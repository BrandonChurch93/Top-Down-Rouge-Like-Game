// node tools/playproof.mjs: the level played in the built site, in the machine's Chromium, by the three inputs.
// (The proof of ruling O2: both routes to a run, in the judged windows, by keyboard, touch and controller.)
//
//   node tools/playproof.mjs                 every window and input, the built site (dist/)
//   --fake                the fake page of tests/capture/fake/ in the place of the built site (until the app is merged)
//   --windows a,b         some of: wide, ipad, phoneUpright, phoneSideways         --inputs a,b    some of: keyboard, touch, controller
//   --rider <file>        the rider's replay to play (default: the first of out/work/bots/**.json, then replays/*.json)
//   --hand-rider          a hand-made rider in the place of a rider's replay: the game's rules, steered a new way each
//                         second, one Pause (for a registry on which the riders of bots/ do not steer yet)
//   --first-launch all    the first-launch route with every input (default: with one input in each window)
//   --live                the rider reads the page's state: bots/policy.ts (decide), bundled for the page by the proof,
//                         is asked before each step and what he says goes out by the device. A rider's file is a Node
//                         tape, and keys or a stick can never follow it to the level's end; this rider can.
//       --level ID --seeds a,b,c   with --live and no --rider: the level and the seeds, tried in turn until one clears
//                         (each run tried is named in the line; a route is a whole level only when it ends at Clear)
//   --gate 1 | 2          the gate's record of that phase (2 as 1, in out/work/playproof/phase-2.json). Phase 1's: the twelve pairs (the four windows by the three inputs; the lead's
//                         ruling of Dec 4, 2026, 9:53 PM MT) by the state-reading rider on the built site, the
//                         returning route of each and the first launch once a window by the window's own input, 16
//                         rides (--routes first | returning | both rides otherwise, and a pair that lacks a route
//                         the gate is owed does not pass in the record), the level of the first ride
//                         and the model's seeds unless --level, --seeds say; writes out/work/playproof/phase-1.json
//                         { commit, tree, dirty, dist: { files, bytes, sha256 }, wallMs, limits, notGreen, pastTime, pairs: [{ pair, pass, routes: [{ route,
//                         seed, end, steps, hash, checkpoints, equal, stills, steers, answers }] }] }; `answers` is
//                         { given, asGiven, neverGiven: { kind: count }, never, chestSkips, notTaken, notGiven, focus, focusApart }: the
//                         rider's answers, how many the page took as given, and the page's inputs he never gave
//                         (`never` is their sum: 0 when the device presses what he says). With --pairs the pairs played are
//                         laid into the record of the same commit, tree and site (so the windows can run side by side).
//                         The gate's time (GATE_TIME): 60 min the whole, 10 min a ride. A ride past its time is stopped
//                         and past the whole's no pair is begun; the record then says notGreen, pastTime and the command,
//                         and the line reads GATE N NOT GREEN, never FAIL. `wallMs` is the time of the runs that made the record:
//                         the clock's time they covered (`runs`, each run's span), added up where they ran one after
//                         another and counted once where they ran side by side.
//       --side-by-side    with --gate: the windows each in a run of its own, begun together, all laying their pairs into
//                         the one record; one gate's line at the end. Each window's lines are also kept in
//                         out/work/playproof/playproof-<window>.json.
//   --lands [LA1,LA5]     the Phase 2 gate's LANDS: one whole ride in each land of the data (or in those named), on the
//                         built site; writes out/work/playproof/lands.json { commit, tree, dist, rider, seed, window,
//                         lands: [{ land, level, end, passed, steps, hash, stateEqual, screen, still, replay }] }. A land
//                         rides its first level unless --levels LA2.3,LA8.2 names another; --rider, --seed, --window say
//                         otherwise than the all-upgrades rider, the config's seed and the first window of the proof.
//                         The lands ridden are laid into the record of the same commit, tree and site.
//                         --kept-alive rides with the contract's switch of a test (RunStart.keptAlive: the knight's
//                         health never falls under 1); such a ride says so in its file and its line, and its record is
//                         out/work/playproof/lands-kept-alive.json, never the gate's.
//   --pairs a-b,c-d       only these windows and inputs of the grid (wide-keyboard,ipad-touch,phoneUpright-touch)
//   --frames [N]          only the real-frames leg (REAL_FRAMES, below), of its two pairs or of those of --pairs (N times each): the
//                         page by its plain address in the device's own window (its points and its scale, frameWindow),
//                         moved by its own frames; Ride pressed by the device; nothing
//                         sent for the span. Red by a Pause the ride laid on itself in its first second or with no
//                         frame over the plan's stall length before it. Under --gate the leg rides after its pair's
//                         rides and stands in the pair's record as `frames`; it is in the pair's pass on a tree
//                         that holds the screens' cure, and a named step ("red, the known pause") on one that does not.
//                         Writes out/work/playproof/frames.json and out/work/playproof/frames/<pair>.png, -frames.json.
//                         While the browser draws by software (no --gpu) what a frame's length makes (a Pause after a
//                         frame over the stall length, a Pause not left) is counted and named, not red (REAL_FRAMES).
//                         The line and the record then say that the first-second rule was NOT JUDGED: whether the
//                         start's Pause is gone on a real machine is UNKNOWN by this leg (the lead's ruling, Dec 3, 9:56 PM MT).
//       --throttle RATE   with --frames alone: the legs under the browser's own CPU throttle (the page's thread RATE times slower)
//       --site DIR        with --frames alone (never under --gate): the legs ride the built site of DIR, not this tree's
//                         own dist/, and nothing is built; the last line and the record name the folder. For a tree laid
//                         without a build: what rides is THAT folder's page, by this tree's tool.
//   --text-change PCT     with --live: the Text size set to PCT once inside each run (the app then sends the input 'view')
//   --chest-choice last   with --live: the rider answers a chest's choice of more changes than one with the LAST change
//                         on show, not the first (bots/policy.ts answers the first alone): a choice that is opened
//                         and then taken is met by a ride of the proof (row O3074). Not with --gate. Each
//                         route of the record says `chestChoices` { pressed, more, notFirst }: the choices the
//                         rider's answer pressed, those with more cards than one, those not answered by the first.
//                         Under this word a card the page's list cuts (given not enabled: under the list's foot)
//                         is brought into view first, as a player does it (row O3119): with keys or a pad the
//                         focus goes to it and one picture is drawn, so the page moves its list; with a finger
//                         the list is dragged. `chestChoices.brought` counts those.
//   --options a,b         with --live: reduceMotion (on from the first step) and, or quickChests (changed after the
//                         first chest is collected), given as the contract's input 'options' through queueInputs
//   --measure             only measure advance(): a minute of ticks with no picture, and with a picture every N ticks
//       --every a,b,c     with --measure: the N's, in ticks (default: the rules' rate, its half and its tenth)
//   --json <file>         another place for the record (default out/work/playproof/playproof.json)
//
// The page is in the drive `driven`: nothing moves until the proof asks. The proof walks a route by pressing
// the controls Game.controls() gives, by the device under test; it plays the rider's replay as device actions
// (steer: held keys, a held stick, an axis pair; a pick: a press on that card's control; Collect likewise);
// it draws only for the stills (each screen first met, each minute of the wave clock); and at the end it
// takes the events the page really took (window.showcase.gameReplay()), plays those again headless under
// Node and compares every checkpoint, the end and the state hash. One PASS or FAIL line per window and input.
//
// Everything the proof knows of the page stands in SEAM, below: the app's names in one place.
import { execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { dirname, isAbsolute, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';
import { args, at, mt, readJson, writeJson } from './lib.mjs';
import { ensureBuilt, launch, pngBytes, record, serveDist } from './browser.mjs';
import { distSum, sameDist } from './lib/dist-sum.mjs';
import { REPLAY_DIR, checkFile, committedReplays, differenceWords, knownWords, openRules, readReplay, replayFaults } from './lib/replay-run.mjs';
import { refuseDataOnDisk } from './lib/judged-data.mjs';
import { NOT_OWN_FAMILY, deviceWindow, laidOf, windowsAsked } from './lib/game-page.mjs';
import { keptAlive, recordRide, windowStart } from './lib/judged-ride.mjs';
import { headlessHashes, writeWindow } from './views.mjs';

/**
 * The windows the proof rides: the four judged windows of config/showcase.json (windows), the sideways phone
 * with them by the lead's ruling of Dec 4, 2026, 9:53 PM MT ("THE SIDEWAYS PHONE IN THE PROOF BY PLAY: RULED
 * YES ... Twelve pairs (the four windows by keyboard, touch and controller)"), which changes his ruling of
 * Dec 3 of the nine pairs.
 */
export const WINDOWS = ['wide', 'ipad', 'phoneUpright', 'phoneSideways'];
export const INPUTS = ['keyboard', 'touch', 'controller'];
export const OUT = 'out/work/playproof';
/**
 * The gate of a phase (--gate N): the record the gate reads, and the pairs it must hold. Phase 1: every window
 * of WINDOWS by every input of INPUTS (twelve since the lead's ruling of Dec 4, 2026, 9:53 PM MT; nine before).
 * Phase 2: the same pairs on the level of the first ride, in a record of its own (the lead's ruling of Dec 3, 2026,
 * 12:27 AM MT, (2)(b): "the nine pairs on LA1.1 as at Phase 1"; tools/GATE-2.md, the row PLAY). What differs is
 * the gate's reading, not this proof's: from Phase 2 a call never answered fails the line (tools/gate.mjs).
 */
export const GATE_PHASES = ['1', '2'];
export const gateRecord = (phase) => `${OUT}/phase-${phase}.json`;
/** The folder the state-reading rider is bundled into, one a run (removed when the run ends). */
export const riderDir = (pid = process.pid) => `${OUT}/rider/${pid}`;
/** The names of the pairs, as --pairs takes them and as the record's `pair` holds them: "<window>-<input>". */
export const gatePairs = () => WINDOWS.flatMap((w) => INPUTS.map((i) => `${w}-${i}`));
/** The ride a land (--lands): the record the gate's line LANDS reads, the folder of its replays and stills, the data's lands. */
export const LANDS_RECORD = `${OUT}/lands.json`;
export const LANDS_OUT = `${OUT}/lands`;
export const LANDS_FILE = 'src/data/levels.json';
/**
 * Where a ride of the lands is kept. PICK (src/sim/contract/types.ts l.111 to l.117, "a test's switch", and
 * kit/PROGRESS.md l.568, a rider kept alive "is refused for the gate's own table", name no record of the lands):
 * a ride with the knight kept alive has a record and a folder of its own, so the record the gate's LANDS reads
 * never holds one.
 * @param {boolean} kept the ride is asked with --kept-alive
 */
export function landsPlace(kept) {
  return kept ? { record: `${OUT}/lands-kept-alive.json`, out: `${OUT}/lands-kept-alive` } : { record: LANDS_RECORD, out: LANDS_OUT };
}
const git = (...words) => { try { return execFileSync('git', words, { cwd: at('.'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; } };

/**
 * The seam with the page: everything the proof knows of the app, in one place. The names are the app's, as
 * agent G gave them (mail of Dec 2, 6:51 PM MT, branch agent/screens c3f6389); the fake page of
 * tests/capture/fake/ carries the same names. PICK (ruling 4 of the lead, Dec 2: "settle the moments' exact
 * names with G"): where G gave no name the proof looks for the control by a word of its id, marked below.
 */
export const SEAM = {
  url: (window) => `?mode=capture&window=${encodeURIComponent(window)}&scene=game`,
  /** The two routes of ruling O2: the screen and the moment each opens at. */
  routes: {
    returning: { screen: 'title', moment: 'returning_main', words: 'returning: Title, Main, Level Select (the World Map where the build opens it, the Land view), Loadout, level, results' },
    first: { screen: 'title', moment: 'first_ride', words: 'first launch: Title, Ride, level, results' },
  },
  /** The control that leads on from a screen with no run. */
  lead(screen) {
    if (screen.id === 'title') return screen.moment === 'first_ride' ? 'menu.title.ride' : 'menu.title.main_menu';
    // world_map: G's word of Dec 3, 2026, 4:14 AM MT (game-plan/SCREENS-menus.md l.576, "Level Select opens World
    // Map"): from G's next rev the returning route passes the World Map; a build that does not open it never asks.
    return { main_menu: 'level_select', world_map: 'menu.map.enter', land_view: 'menu.land.start', loadout: 'menu.loadout.ride_out' }[screen.id] ?? null;
  },
  // reveals: G's word of Dec 3, 2026, 1:59 PM MT (kit/addenda/012-sizes-and-lengths.md, rule 9): a chest that
  // evolves or fuses plays the reveal of that change before its Collect, on the screen `evolution` or `fusion`;
  // its Skip lands on the card at rest and `run.evolve.continue` leaves it. A build without the reveal never
  // shows these screens, and the proof never asks for them.
  // run: the screens of live play, the HUD and each screen that is the HUD with a thing of its own over it
  // (src/ui/flow.ts, LIVE_SCREENS: "The rider is steered on them and Pause is theirs"; G's mail of Dec 4, 2026,
  // 2:24 AM MT). The proof steers and pauses on each as on the HUD; tests/capture/playproof-ride.test.ts holds
  // this list to the app's own, so a live screen the app names anew is red there before it is a ride's fault.
  screens: { run: ['hud', 'boss_warning', 'boss_bar', 'teach_captions', 'post_revive', 'found_banner', 'land_rules'], hand: 'level_up', chest: 'chest', reveals: ['evolution', 'fusion'], pause: 'pause', results: ['victory', 'defeat'] },
  controls: {
    card: (position) => `card:${position}`,
    isCard: (id) => /^card:\d+$/.test(id),
    collect: 'run.chest.collect',
    notNow: 'run.chest.not_now',
    chestSkip: 'run.chest.skip',
    revealContinue: 'run.evolve.continue',
    pause: 'pause',
    /** PICK: G named no Resume control; the first control of Pause whose id holds the word. */
    resume: (controls) => controls.find((c) => /resume/.test(c.id))?.id ?? null,
    /**
     * A player's leaving of a ride that is kept (row O2409): Leave on Pause, then Save and leave on the screen
     * that Leave opens. The two names are the data's keys of the buttons' words (src/data/text.json),
     * by which the app names the controls; tests/capture/view-ridden.test.ts holds them to the data and to
     * the layouts. The play proof presses neither: the views' tool does (tools/views.mjs, rideOnPage).
     */
    leave: 'run.pause.leave',
    saveAndLeave: 'run.pause.leave_save_btn',
  },
  /** The controls a key or a controller's focus does not stand on. */
  noFocus: ['pause'],
  landStart: (screen, wanted) => screen.id === 'land_view' && wanted === 'menu.land.start',
  /**
   * A CONTROL THAT THE KEYS AND THE CONTROLLER PRESS BY A CONFIRM WHERE THEIR FOCUS STANDS, and not by going to
   * it (the lead's ruling fr7za of Dec 11, 2026, 6:20 AM MT, (a): "With keys or a controller the focus moves
   * over the lands and the land in focus is the land picked; Enter, Space or A on an open land opens its Land
   * view; on a locked land nothing ...; the ring lies on plaques alone"; src/app/inputs/intents.ts, `mapStops`,
   * `takeIntent`). The World Map's ENTER is no stop of the focus: the Confirm on the plaque of the land in
   * focus is the press of it. True where `wanted` is such a control of the screen and `focus` a control the
   * Confirm is made on for it. tests/capture/playproof-map-keys.test.ts holds the names to the app's own and
   * rides the proof's keys over the app's own map. On the Land view Confirm on the selected seal
   * starts its level (kit/addenda/055, rules 1, 2 and 7). This checks the name only: the device
   * must also see the seal picked and START available (playproof-land-keys.test.ts).
   */
  confirmedFrom(screen, wanted, focus) {
    if (SEAM.landStart(screen, wanted)) return typeof focus === 'string' && /^seal_[1-9]\d*$/.test(focus);
    return screen.id === 'world_map' && wanted === 'menu.map.enter' && typeof focus === 'string' && focus.startsWith('menu.map.land.');
  },
  keys: {
    steer: { up: 'KeyW', down: 'KeyS', left: 'KeyA', right: 'KeyD' },
    card: (position) => `Digit${position + 1}`,
    confirm: 'Enter', next: 'ArrowRight', pause: 'Escape',
  },
  /**
   * The standard controller mapping (W3C Gamepad): A, Menu, D-pad right; the left stick's axes. The app reads
   * the controller inside advance(), once a step, before the step: a press is asked for with one step.
   */
  pad: { confirm: 0, pause: 9, next: 15, buttons: 17, pollSteps: 1 },
  /**
   * The touch stick has no control: a finger that lands on no control in the lower part of the window
   * (the setting touch_stick_zone_pct) is the stick, floating where it landed. The finger of the proof lands
   * in the middle of that part.
   */
  stickLandsAt: (layout, zonePct) => ({ x: layout.widthPx / 2, y: layout.heightPx * (1 - zonePct / 200) }),
  /**
   * How far the finger moves for a full lean, in device pixels: the stick's OWN reach as the app sets it (the
   * radius in points of the stick's size, times the layout's scale, times the window's device scale:
   * src/app/game.ts, fit), divided by the stick's sensitivity (src/app/inputs/touch.ts: the lean is the
   * travel over the reach, times the sensitivity). A full lean of the rider is then a lean of 1 on the page
   * and a lesser lean its own share, and the finger never leaves reach / sensitivity of where it landed.
   * `stick` is what stickOnPage below reads at the page's own door, with the radius the data names for the
   * size's word: no number is typed here.
   * PICK (game-plan/BALANCE-feel.md l.270: in floating mode the stick's middle comes after a thumb dragged
   * beyond 1.35 radii; the lead's ruling of Dec 5, 2026, 5:03 PM MT and the apps builder's mail of 5:06 PM):
   * until then this was a share of the lower part's height (0.2 of the window's height: 2.35 radii on the
   * upright phone), which the app clamped to a full lean. Under the chase that finger would drag the middle
   * after it and the next steer, reckoned from the landing, would be skewed. One line to change.
   */
  stickReachPx: (layout, stick) => {
    const parts = { scale: layout?.scale, radiusPt: stick?.radiusPt, deviceScale: stick?.deviceScale, sensitivity: stick?.sensitivity };
    for (const [name, value] of Object.entries(parts)) {
      if (!(typeof value === 'number' && Number.isFinite(value) && value > 0)) throw new Error(`the touch stick's reach cannot be reckoned: ${name} is ${JSON.stringify(value)}, not a number above 0`);
    }
    return (parts.radiusPt * parts.scale * parts.deviceScale) / parts.sensitivity;
  },
};

// ----------------------------------------------------------------------------------------------------------
// The parts with no browser in them (tests/capture/playproof.test.ts).

/** The windows of the proof: sizes from config/showcase.json, touch and device scale from the plan's reference shapes. */
export function windowSpecs(names = WINDOWS) {
  const sizes = readJson('config/showcase.json').windows;
  const shapes = readJson('src/scenes/test/plan-values.json').windows;
  return names.map((name) => {
    const size = sizes[name];
    const shape = shapes[name];
    if (!size || typeof size.width !== 'number' || !shape) throw new Error(`There is no window "${name}" in config/showcase.json and the plan's reference shapes.`);
    return { name, width: size.width, height: size.height, touch: shape.touch === true, deviceScale: shape.deviceScale };
  });
}

/**
 * A steering as held keys; no key for no tilt. Sorted.
 * PICK (no line of the plan turns a heading into keys; a property of the proof, no number of the game): the
 * nearest of the eight ways the four keys can hold, whatever the tilt.
 */
export function keysOf(x, y, keys = SEAM.keys.steer) {
  if (x === 0 && y === 0) return [];
  const way = Math.round(Math.atan2(y, x) / (Math.PI / 4));
  const dx = Math.round(Math.cos(way * (Math.PI / 4)));
  const dy = Math.round(Math.sin(way * (Math.PI / 4)));
  return [dx > 0 ? keys.right : dx < 0 ? keys.left : null, dy > 0 ? keys.down : dy < 0 ? keys.up : null].filter(Boolean).sort();
}

/** A steering as a controller's axis pair, each from -1 to 1. */
export function axesOf(x, y, grid) {
  return [x / grid, y / grid];
}

/** A steering as the offset of a held finger from where it came down, in pixels. */
export function stickOffset(x, y, grid, reachPx) {
  return { dx: (x / grid) * reachPx, dy: (y / grid) * reachPx };
}

/**
 * What the page's own door says of the touch stick as the finger lands: the word of its size and its
 * sensitivity as the profile holds them (window.game.core.store.setting: the data's start on a fresh
 * profile, the player's own rows where he moved them) and the window's device scale. Null where the page
 * gives no such door.
 */
export function stickOnPage(page) {
  return page.evaluate(() => {
    const core = window.game?.core;
    if (typeof core?.store?.setting !== 'function' || typeof core?.window !== 'function') return null;
    return { size: core.store.setting('touch_stick_size'), sensitivity: core.store.setting('touch_stick_sensitivity'), deviceScale: core.window().deviceScale };
  });
}

/**
 * What the touch finger needs of the rules: the share of the window that is the stick's zone, and the radius
 * in points the data names for a word of the stick's size (src/data/views.ts, touchStickRadiusPt).
 * @param {{ data: { number: (name: any) => number }, load: (file: string) => Promise<any> }} rules
 */
export async function stickRules(rules) {
  const views = await rules.load('src/data/views.ts');
  return { zonePct: rules.data.number('touch_stick_zone_pct'), radiusPt: (word) => views.touchStickRadiusPt(word) };
}

/**
 * A rider's replay as a tape of device actions: the steerings and the Pause and Resume by their tick, the
 * picks and the Collects in their order, and what the proof has no device action for, counted by type.
 */
export function tapeOf(replay) {
  const tape = { seed: replay.seed, level: replay.start.level, steps: replay.steps, timed: [], picks: [], collects: 0, notTurned: {} };
  for (const input of replay.inputs) {
    if (input.type === 'steer') tape.timed.push({ tick: input.tick, type: 'steer', x: input.x, y: input.y });
    else if (input.type === 'pause' || input.type === 'resume') tape.timed.push({ tick: input.tick, type: input.type });
    else if (input.type === 'pick') tape.picks.push({ tick: input.tick, position: input.position });
    else if (input.type === 'prompt' && input.prompt === 'chestCollect') tape.collects += 1;
    else {
      const what = input.type === 'prompt' ? `prompt:${input.prompt}` : input.type;
      tape.notTurned[what] = (tape.notTurned[what] ?? 0) + 1;
    }
  }
  return tape;
}

/**
 * The script that replaces navigator.getGamepads before the page's own code runs: one controller of the
 * standard mapping, whose state the proof sets through `window.__proofPad`.
 */
export function padScript(buttons = SEAM.pad.buttons) {
  return `(() => {
  const pad = {
    id: 'Proof controller (STANDARD GAMEPAD)', index: 0, connected: false, mapping: 'standard', timestamp: 0,
    axes: [0, 0, 0, 0], buttons: Array.from({ length: ${buttons} }, () => ({ pressed: false, touched: false, value: 0 })),
    hapticActuators: [], vibrationActuator: null,
  };
  const list = () => (pad.connected ? [pad, null, null, null] : [null, null, null, null]);
  Object.defineProperty(Navigator.prototype, 'getGamepads', { value: list, configurable: true, writable: true });
  window.__proofPad = {
    connect() { pad.connected = true; pad.timestamp += 1; const e = new Event('gamepadconnected'); e.gamepad = pad; window.dispatchEvent(e); },
    axes(values) { values.forEach((v, i) => { pad.axes[i] = v; }); pad.timestamp += 1; },
    button(index, down) { pad.buttons[index] = { pressed: down, touched: down, value: down ? 1 : 0 }; pad.timestamp += 1; },
  };
})();`;
}

/**
 * The focus of the keys and the controller, followed as the app keeps it (src/app/inputs/intents.ts, Focus;
 * tests/capture/playproof.test.ts holds the two side by side): on a screen it did not stand on, or when its
 * control no longer takes a press, the first control that does; kept else; a move goes round. The app asks
 * for its focus at every picture it draws and at every press of a key or a button, so the proof calls `on`
 * at those same moments with the controls of that moment. Where the page gives its focus
 * (window.showcase.focus()) the proof reads it and `set` brings the follower to it.
 *
 * `throughMoments` is the app's rule for a new moment of the same screen: false, the first control anew (the
 * app as it stands on main f7c9f80a); true, the control kept where it still takes a press (the screens' agent's
 * change, the lead's yes of Dec 3, 4:12 PM MT; its rule in its own words: "a new screen id takes the first
 * control that takes a press; a new moment of the same screen keeps the control if it still takes a press,
 * else the first"). The follower holds both so the app's change can land in any trial: the test asks the app's
 * Focus which it keeps, and the device under test follows one of each (driver, below).
 */
export function focusFollower(noFocus = SEAM.noFocus, { throughMoments = false } = {}) {
  let key = '';
  let id = null;
  const live = (controls) => controls.filter((c) => c.enabled && !noFocus.includes(c.id));
  const place = (screen) => (throughMoments ? `${screen.id}` : `${screen.id}/${screen.moment}`);
  const follower = {
    on(screen, controls) {
      const here = place(screen);
      const list = live(controls);
      if (here !== key || id === null || !list.some((c) => c.id === id)) { key = here; id = list[0]?.id ?? null; }
      return id;
    },
    move(screen, controls, step = 1) {
      const list = live(controls);
      const now = follower.on(screen, controls);
      if (now === null || list.length < 2) return false;
      id = list[(list.findIndex((c) => c.id === now) + step + list.length) % list.length].id;
      return true;
    },
    /** The focus as the page gave it: taken where it is a control that takes a press on this screen. */
    set(screen, controls, read) {
      if (!live(controls).some((c) => c.id === read)) return false;
      key = place(screen);
      id = read;
      return true;
    },
  };
  return follower;
}

/**
 * The press that is the proof's own on a chest, and no answer of the rider's: the Skip of the reveal that
 * still plays, or else the Continue of the reveal of the change the chest made, once that stands at rest.
 * Null where the screen gives neither to press: the rider waits a step.
 * @param {{ id: string, enabled: boolean }[]} controls
 */
export function chestOwnPress(controls) {
  for (const id of [SEAM.controls.chestSkip, SEAM.controls.revealContinue]) {
    const control = controls.find((c) => c.id === id && c.enabled);
    if (control) return control;
  }
  return null;
}

/**
 * What the proof's state-reading rider can be told to answer on a chest's choice (--chest-choice): `first`, the
 * rider's own answer (bots/policy.ts `answerChest`: the first change on show, the one that stands open when the
 * chest arrives), and `last`, the last change on show where more than one stands: a choice that is opened and
 * then taken (game-plan/rulings/LR487.md l.213 (f): "A tap on a closed choice opens it; a tap on the open one
 * takes it [...]; with a controller or keys, moving the focus opens and confirm takes").
 * PICK (row O3074; game-plan/rulings/LR487.md l.213 names no choice a rider of the proof takes, and
 * tests/capture/playproof-choice-rider.test.ts l.21 leaves it: "Which rider, by which seed or by which option of
 * the proof, is the cure's pick"): the LAST on show, told by an option of the proof's own. It is another than
 * the first on every chest of more changes than one, needs no seed and no number, and touches nothing of bots/,
 * so no stored ride and no ride of the gate moves. To undo: drop the option, the second word here and the two
 * lines of the rider's text that read it.
 */
export const CHEST_CHOICES = ['first', 'last'];

/**
 * The word of --chest-choice, or undefined where it is not given. It goes with --live, never with --gate (the
 * gate rides the rider as it stands), and names one of CHEST_CHOICES.
 * @param {{ [word: string]: unknown }} a the words of the command line
 */
export function chestChoiceOf(a) {
  const word = a['chest-choice'];
  if (word === undefined) return undefined;
  if (a.gate !== undefined) throw new Error('--chest-choice does not go with --gate: the gate plays the built site by the state-reading rider, as it stands.');
  if (!a.live) throw new Error('--chest-choice goes with --live.');
  if (!CHEST_CHOICES.includes(String(word))) throw new Error(`--chest-choice takes one of ${CHEST_CHOICES.join(', ')}, not "${String(word)}".`);
  return String(word);
}

/**
 * One answer of the rider's laid into a ride's count of its chest's choices (playRoute; row O3074): `pressed`,
 * the choices his own answer pressed; `more`, those that stood with more cards than one on show; `notFirst`,
 * those that pressed another card than the first. Counts of the ride, no number of the game: a record whose
 * `notFirst` is 0 has shown no choice answered otherwise than by the first, whatever word it was started with.
 * An answer that is no chest's choice changes nothing.
 * @param {{ pressed: number, more: number, notFirst: number }} count
 * @param {{ type: string, prompt?: string, position?: number }} input the rider's answer
 * @param {readonly { id: string }[]} controls the controls on show when it is pressed
 */
export function countChestChoice(count, input, controls) {
  if (!(input.type === 'prompt' && input.prompt === 'chestChoice')) return count;
  count.pressed += 1;
  if (controls.filter((c) => SEAM.controls.isCard(c.id)).length > 1) count.more += 1;
  if (input.position > 0) count.notFirst += 1;
  return count;
}

/**
 * What the proof says when the rider gives the same answer step after step and the page stays as it stands
 * (playRoute, LIVE_STALL). Two cases, told apart (row O3074; MEASURED on main 567ee9a4, Dec 11, 2026, 6:37 AM
 * MT: a chest of three changes on the moment choice_many_scrolling, the page's list giving the third card as
 * not enabled): `waited` null, the proof pressed the answer's control each time and the page did not take it;
 * `waited` given, the page's list held no enabled control for the answer, so the proof, which presses nothing
 * the page says takes no press, pressed nothing at all. The second is no word on what the page takes.
 * @param {{ inputs: object[], screen: { id: string, moment?: string }, again: number, step?: number, waited: { id: string | null, controls: { id: string, enabled: boolean }[] } | null }} o
 */
export function stallWords({ inputs, screen, again, step, waited }) {
  if (waited === null) return `The page does not take the rider's ${JSON.stringify(inputs)} on the screen ${screen.id} (pressed ${again} times, step ${step}).`;
  const there = waited.controls.find((c) => c.id === waited.id);
  const list = waited.controls.map((c) => `${c.id}${c.enabled ? '' : ' not enabled'}`).join(', ') || 'none';
  return `The page gives no control that takes a press for the rider's ${JSON.stringify(inputs)} on the screen ${screen.id}/${screen.moment}: ${waited.id} ${there ? 'not enabled' : 'not there'} in its list (${list}). The proof presses no control the page gives as not enabled, so nothing was pressed for it in ${again} steps (step ${step}).`;
}

/**
 * The list of the page that cuts a control (row O3119): of `lists` (the page's door window.game.lists(): each
 * list's box in the canvas's pixels, how far it can move, `over`, and has, `at`, and its way, `axis`), the one
 * in whose row the control stands, past whose foot or above whose head the control's middle lies, and which can
 * still move that way. Null where none is: the control is then not enabled for another reason than its list,
 * and the proof brings nothing.
 * MEASURED on main 567ee9a4's built page, Dec 11, 2026, 7:16 AM MT (seed 5 of LA1.1, phone upright, keys,
 * --chest-choice last): the list "ready changes" (y 646.5, height 1423.5, over 1266, at 0) and the third card
 * of a chest of three at y 2490, given not enabled (src/app/game.ts, the door `controls`: a control its list
 * cuts is given so).
 * @param {{ x: number, y: number, width: number, height: number }} control
 * @param {readonly { name: string, x: number, y: number, width: number, height: number, over: number, at: number, axis?: 'x' | 'y' }[]} lists
 */
export function cutByList(control, lists) {
  for (const list of lists) {
    const [way, long, row, wide] = list.axis === 'x' ? ['x', 'width', 'y', 'height'] : ['y', 'height', 'x', 'width'];
    const beside = control[row] + control[wide] / 2;
    if (beside < list[row] || beside >= list[row] + list[wide]) continue;
    const middle = control[way] + control[long] / 2;
    if (middle >= list[way] + list[long] ? list.at < list.over : middle < list[way] && list.at > 0) return list;
  }
  return null;
}

/**
 * How far a list is to move to show a control it cuts, in the list's own pixels, positive down the list (or
 * along the row): the control's middle to the middle of the list's box, and no further than the list has left
 * either way.
 * PICK (row O3119; no plan line says where in its list a card stands when a player has brought it): the
 * middle of the box, so the card stands off the list's soft ends. The page's own road for the keys' focus
 * shows the control whole and no more (src/app/inputs/lists.ts `placesFor`); on the page measured both come to
 * the list's end. To undo: this one line.
 */
export function bringBy(control, list) {
  const [way, long] = list.axis === 'x' ? ['x', 'width'] : ['y', 'height'];
  const want = control[way] + control[long] / 2 - (list[way] + list[long] / 2);
  return Math.max(-list.at, Math.min(list.over - list.at, want));
}

/**
 * PICK (properties of the proof, no number of the game): a finger that drags a list lands and lifts in the
 * middle half of the list's box (a quarter of its length in from each end), so it stays inside the list and off
 * its ends; and one drag is sent as so many moves, so the page meets a finger that moves and no jump.
 */
const DRAG_REACH = { from: 1 / 4, to: 3 / 4 };
const DRAG_MOVES = 8;

/**
 * The roads of a finger that drags a list `by` of its pixels (bringBy): each from a point of the list's box to
 * another, in the canvas's pixels, against the way the list is to move (the window follows the finger:
 * src/app/inputs/lists.ts `dragged`), no road longer than the middle half of the box, as many as the way needs.
 * @returns {{ from: { x: number, y: number }, to: { x: number, y: number } }[]}
 */
export function fingerRoads(list, by) {
  const [way, long, row, wide] = list.axis === 'x' ? ['x', 'width', 'y', 'height'] : ['y', 'height', 'x', 'width'];
  const beside = list[row] + list[wide] / 2;
  const [head, foot] = [list[way] + list[long] * DRAG_REACH.from, list[way] + list[long] * DRAG_REACH.to];
  const roads = [];
  for (let left = Math.abs(by); left > 0; ) {
    const go = Math.min(left, foot - head);
    const [from, to] = by > 0 ? [foot, foot - go] : [head, head + go];
    roads.push({ from: { [row]: beside, [way]: from }, to: { [row]: beside, [way]: to } });
    left -= go;
  }
  return roads;
}

/**
 * The control of the rider's answer that the proof brings into view before it presses it (row O3119): a card
 * that is there and given as not enabled, and only under the word --chest-choice of another answer than the
 * first. Null otherwise.
 * PICK (the lead's word on row O3074, Dec 11, 2026, 6:48 AM MT: "no stored ride moves by it, which was my one
 * term"): the bringing rides with that word alone, so a ride of the gate, whose rider answers the first card,
 * is played to the letter as before. To undo: drop the first condition.
 * @param {{ chestChoice?: string } | null} live
 * @param {string | null} id the control of the rider's answer
 * @param {readonly { id: string, enabled: boolean }[]} controls
 */
export function cutCardOf(live, id, controls) {
  if (live === null || live.chestChoice === undefined || live.chestChoice === CHEST_CHOICES[0]) return null;
  if (id === null || !SEAM.controls.isCard(id)) return null;
  const control = controls.find((c) => c.id === id);
  return control === undefined || control.enabled ? null : control;
}

/**
 * What the proof starts its state-reading rider with (playRoute): the facts of buildLiveRider, the run's seed,
 * and what he answers on a chest's choice (CHEST_CHOICES; the first where --chest-choice is not given).
 * @param {{ facts: object, chestChoice?: string }} live
 * @param {number | null} seed
 */
export const riderStartOf = (live, seed) => ({ ...live.facts, seed, chestChoice: live.chestChoice ?? CHEST_CHOICES[0] });

/** The inputs of an open reward (a hand, a chest, a prompt): what a rider answers with, and what a press on a wrong control sends. */
export const ANSWER_KINDS = ['pick', 'reroll', 'banish', 'hold', 'skip', 'confirm', 'cancel', 'prompt'];

/**
 * What the page took of the rider's answers. `inputs`: the page's replay. `asked`: the state-reading rider's
 * answers in their order, each with the step it was given at, the hand's number and the place in `stood`
 * (he gives an answer again at every step until the page takes it: the same answer on the same hand or
 * chest is one answer). `stood`: the screens of the run with the step each stood from.
 * Gives: `given`, the answers he gave; `asGiven`, how many of them the page took as he gave them; `neverGiven`,
 * the page's inputs of an open reward that are no answer of his, by kind (a pick of another card is a
 * `pick`); `never`, their sum; `chestSkips`, the Skip of a chest's reveal, which the proof presses itself
 * where he asked for Collect and which is no fault; `notTaken`, his answers the page did not take, and
 * `notGiven`, the page's inputs he never gave, each as it stands.
 * PICK (the lead's ruling of Dec 2, 11:06 PM MT, point 3, names the counts and no rule for an answer given
 * again): the same answer on the same hand or chest, while the same screen stands, is one answer.
 * PICK (the same ruling, "so the gate can fail PLAY on a count above 0 from Phase 2"): the counts are said in
 * the route's line and kept in the record; they fail no route here.
 */
export function answersTaken(inputs, asked, stood, chestScreen = SEAM.screens.chest) {
  const same = (x, y) => x.type === y.type && x.position === y.position && x.prompt === y.prompt && x.choice === y.choice && x.rise === y.rise;
  const groups = [];
  for (const e of asked) {
    const last = groups[groups.length - 1];
    if (last && same(last, e) && last.hand === e.hand && last.stood === e.stood) continue;
    groups.push({ ...e, taken: 0 });
  }
  const lastAt = (list, tick) => { let found = null; for (const e of list) { if (e.step > tick) break; found = e; } return found; };
  const out = { given: groups.length, asGiven: 0, neverGiven: {}, never: 0, chestSkips: 0, notTaken: [], notGiven: [] };
  for (const input of inputs) {
    if (!ANSWER_KINDS.includes(input.type)) continue;
    const g = lastAt(groups, input.tick);
    const mine = { type: input.type, position: input.type === 'pick' ? input.position : undefined, prompt: input.prompt, choice: input.prompt === 'chestChoice' ? JSON.stringify(input.choice ?? null) : undefined, rise: input.prompt === 'revive' ? input.rise : undefined };
    if (g !== null && same(g, mine)) {
      // The same answer taken twice is two answers of two rewards that stood back to back.
      if (g.taken > 0) out.given += 1;
      g.taken += 1;
      out.asGiven += 1;
      continue;
    }
    if (input.type === 'skip' && lastAt(stood, input.tick)?.id === chestScreen) { out.chestSkips += 1; continue; }
    const kind = input.type === 'prompt' ? String(input.prompt) : input.type;
    out.neverGiven[kind] = (out.neverGiven[kind] ?? 0) + 1;
    out.never += 1;
    out.notGiven.push(input);
  }
  out.notTaken = groups.filter((g) => g.taken === 0).map(({ taken, stood: place, ...answer }) => answer);
  return out;
}

/**
 * The inputs of the proof on a window; the first is the one the first-launch route is played with when not all are.
 * PICK (ruling O2 of the manager asks for both routes proven and names no input for each): the first-launch
 * route is played by the window's own input (touch on a touch window, else the keyboard); --first-launch all
 * plays it by every input.
 */
export function firstLaunchInput(window, inputs) {
  const own = window.touch ? 'touch' : 'keyboard';
  return inputs.includes(own) ? own : inputs[0];
}

/** The names `--routes` takes, each with the routes it rides. */
export const ROUTES_ASKED = { first: ['first'], returning: ['returning'], both: ['returning', 'first'] };

/**
 * The routes a pair rides, the returning route first. With nothing asked: the manager's ruling O2
 * (kit/PROGRESS.md l.828: "prove both routes. The gate's words (from Main, kit/08-BUILD-ORDER.md l.91) name the
 * return route, and its proofs in the three windows with the three inputs are owed there. The first launch is
 * what a new save opens at Play review 1: prove it too, in each window at least"), so the returning route in
 * every pair and the first launch where the input is one of `firstWith` (firstLaunchInput, above). The gate
 * rides the same: the lead's ruling of Dec 3, 2026, 4:24 PM MT, which withdraws his ruling of Dec 2, 9:34 PM MT
 * ("one route for each pair is enough (the first-time route); both routes if the time allows") that the gate
 * rode the first launch alone by. `asked` (--routes, under --gate) rides otherwise, for a run of some pairs.
 */
export function routesOf(input, firstWith, asked) {
  if (asked !== undefined && asked !== null) {
    if (!Object.hasOwn(ROUTES_ASKED, asked)) throw new Error(`--routes takes ${Object.keys(ROUTES_ASKED).join(', ')}, not ${asked}.`);
    return [...ROUTES_ASKED[asked]];
  }
  return ['returning', ...(firstWith.includes(input) ? ['first'] : [])];
}

/**
 * The play proof's own time under --gate (the lead's ruling of Dec 3, 2026, 5:58 PM MT: "60 min for the whole
 * --gate 2, 10 min a ride; a run past it reads NOT GREEN with the command, never FAIL; the record keeps wallMs
 * for the gate's row"). They are times of this tool on a machine, no numbers of the game.
 * PICK (the same ruling names --gate 2 and not --gate 1): the two limits hold under --gate of either phase,
 * the two being one ride list (GATE_PHASES, above).
 */
export const GATE_TIME = { wholeMin: 60, rideMin: 10 };
const MS_IN_MIN = 60 * 1000;
export const gateLimits = (time = GATE_TIME) => ({ wholeMs: time.wholeMin * MS_IN_MIN, rideMs: time.rideMin * MS_IN_MIN });

/** A piece of work that ran past its time (withinTime): the proof is NOT GREEN by it, never FAIL. */
export class PastTime extends Error {
  constructor(ms) { super(`stopped past its time (${Math.round(ms / MS_IN_MIN)} min a ride)`); this.name = 'PastTime'; this.limitMs = ms; }
}

/**
 * `work` raced against `ms`: what the work gives if it ends in time; a PastTime if it does not, thrown after
 * `stop` has stopped it (the page of a ride is closed, so its calls end). What the stopped work says after its
 * time is nobody's.
 * @template T
 * @param {Promise<T>} work
 * @param {number} ms
 * @param {() => unknown} [stop]
 * @returns {Promise<T>}
 */
export async function withinTime(work, ms, stop = () => {}) {
  let timer = null;
  const late = new Promise((_, no) => { timer = setTimeout(() => no(new PastTime(ms)), ms); });
  work.catch(() => {});
  try {
    return await Promise.race([work, late]);
  } catch (e) {
    if (e instanceof PastTime) await stop();
    throw e;
  } finally {
    clearTimeout(timer);
  }
}

/**
 * The length of the clock's time the spans cover, each [from, to] in the clock's milliseconds: a stretch two
 * spans share is counted once, a stretch between two spans not at all.
 * @param {{ from: number, to: number }[]} spans
 */
export function spansMs(spans) {
  let ms = 0;
  let reached = -Infinity;
  for (const s of [...spans].sort((x, y) => x.from - y.from)) {
    if (s.to <= reached) continue;
    ms += s.to - Math.max(s.from, reached);
    reached = s.to;
  }
  return ms;
}

/**
 * The runs a gate's record holds, each by its span on the clock: this run's, and the record's own when a pair
 * of it is kept; a run that rides every pair the record held begins anew. A record made before the runs were
 * kept says its time (`wallMs`) and no span: that time is laid on the clock right before this run, so it adds whole.
 * @param {{ runs?: { from: number, to: number }[], wallMs?: number, pairs?: { pair: string }[] } | null} old the record of the same commit, tree and site, or null
 * @param {string[]} riding the pairs this run rides
 * @param {{ from: number, to: number }} run this run's span so far
 */
export function gateRuns(old, riding, run) {
  const kept = old !== null && Array.isArray(old.pairs) && old.pairs.some((p) => !riding.includes(p.pair));
  if (!kept) return [run];
  if (Array.isArray(old.runs)) return [...old.runs, run];
  return typeof old.wallMs === 'number' && old.wallMs > 0 ? [{ from: run.from - old.wallMs, to: run.from }, run] : [run];
}

/**
 * The time a gate's record holds (`wallMs`): the clock's time its runs covered (gateRuns, spansMs). Runs one
 * after another add up; runs side by side, the windows each in a process of its own, count the clock once.
 * PICK (the lead's ruling of Dec 3, 2026, 5:58 PM MT, names "the whole --gate 2" and not how a record filled
 * by several runs counts; his ruling of Dec 4, 2026, 9:53 PM MT, asks that "twelve pairs end inside the gate's
 * hour" with the "windows side by side"): the limit is on the clock's time the runs that made the record
 * covered, which is their sum where none lay beside another, as it was before.
 * @param {Parameters<typeof gateRuns>[0]} old
 * @param {string[]} riding
 * @param {{ from: number, to: number }} run
 */
export function gateTime(old, riding, run) {
  return spansMs(gateRuns(old, riding, run));
}

/**
 * The pairs of a record after a run: the record's pairs this run did not ride, and this run's, in the order of `names`.
 * @template {{ pair: string }} P
 * @param {P[] | null} old
 * @param {P[]} pairs
 * @param {string[]} names
 * @returns {P[]}
 */
export function layPairs(old, pairs, names) {
  return [...(old ?? []).filter((p) => !pairs.some((q) => q.pair === p.pair)), ...pairs].sort((x, y) => names.indexOf(x.pair) - names.indexOf(y.pair));
}

/** How long a run waits for a record another run holds (withHold), in milliseconds: a time of this tool, no number of the game. */
export const HOLD_WAIT_MS = 60 * 1000;

/**
 * `work` done while this run alone holds `file`: runs side by side each read the record anew, lay their pairs
 * in and write it, one at a time. The hold is a folder beside the file (`<file>.hold`), made by one run and
 * removed when its work ends, by a fault as by a result. A hold never let go (a run killed inside it) is waited
 * for `waitMs`, then named with what removes it.
 * @template T
 * @param {string} file an absolute path
 * @param {() => T} work
 * @param {number} [waitMs]
 * @returns {T}
 */
export function withHold(file, work, waitMs = HOLD_WAIT_MS) {
  const hold = `${file}.hold`;
  mkdirSync(dirname(file), { recursive: true });
  const until = Date.now() + waitMs;
  for (;;) {
    try { mkdirSync(hold); break; } catch (e) {
      if (e?.code !== 'EEXIST') throw e;
      if (Date.now() >= until) throw new Error(`The record is held by another run and was not let go in ${Math.round(waitMs / 1000)} s: ${hold}. If no play proof is running, remove that folder and run again.`);
      Atomics.wait(new Int32Array(new SharedArrayBuffer(4)), 0, 0, 20);
    }
  }
  try { return work(); } finally { rmSync(hold, { recursive: true, force: true }); }
}

/**
 * The gate's word on a record: PASS, FAIL, or NOT GREEN when the proof ran past its time (a ride stopped at its
 * limit, or the whole past its own): then the pairs left are owed a run again and nothing is said to have failed.
 * @param {{ names: string[], pairs: { pair: string, pass: boolean, pastTime?: boolean }[], moved: boolean, wallMs: number, stoppedAt?: number | null, limits?: { wholeMs: number, rideMs: number } }} given
 */
export function gateVerdict({ names, pairs, moved, wallMs, stoppedAt = null, limits = gateLimits() }) {
  const missing = names.filter((n) => !pairs.some((p) => p.pair === n));
  const notPassed = pairs.filter((p) => !p.pass).map((p) => p.pair);
  const late = pairs.filter((p) => p.pastTime === true).map((p) => p.pair);
  const pastTime = [];
  if (late.length) pastTime.push(`a ride stopped at ${Math.round(limits.rideMs / MS_IN_MIN)} min: ${late.join(', ')}`);
  if (stoppedAt !== null) pastTime.push(`no ride begun after ${Math.round(stoppedAt / 1000)} s of the whole's ${Math.round(limits.wholeMs / MS_IN_MIN)} min`);
  else if (wallMs > limits.wholeMs) pastTime.push(`the whole took ${Math.round(wallMs / 1000)} s of its ${Math.round(limits.wholeMs / MS_IN_MIN)} min`);
  const pass = !moved && missing.length === 0 && notPassed.length === 0 && pastTime.length === 0;
  // The pairs to ride again: the ones stopped, and the ones not begun when the whole's time stopped the run;
  // none named (the whole gate) when the whole alone was late.
  const again = [...new Set([...late, ...(stoppedAt !== null ? missing : [])])].sort((x, y) => names.indexOf(x) - names.indexOf(y));
  return { pass, word: pastTime.length ? 'NOT GREEN' : pass ? 'PASS' : 'FAIL', missing, notPassed, pastTime, again };
}

/**
 * THE REAL-FRAMES LEG (the lead's rulings of Dec 3, 2026, 6:25 PM and 6:32 PM MT). Every ride of this proof is
 * stepped by the capture's clock (SEAM.url, advance), so a thing the page does only by its own frames is never
 * met by it: the Pause the ride laid on itself with no press (the stall rule of game-plan/BALANCE-feel.md l.412
 * taking the land's first pictures for a stall; the prober's probe, agent/packs b92f4a88). The leg is short and
 * never a whole ride: the page by its plain address, as a person opens it, driven by its own frames; Ride
 * pressed by the pair's device; then NOTHING is sent for the span, but a Resume where the plan's rule paused it.
 *   RED     a Pause laid in the ride's first second (the fault the screens' rev E mends);
 *   RED     a Pause laid with no frame over the stall length before it (a pause without cause), and a
 *           `focusLost` or a `pause` among the rules' inputs that no Pause seen stands for;
 *   counted a Pause laid in mid-ride right after a measured frame over the stall length: the plan's rule
 *           working; the leg presses Resume by the device, as a player would, and rides on.
 * `pairs`: the lead's two. `cure`: the file the screens' cure brought (rev E, agent/screens 45b4e7a3); a tree
 * without it rides the leg as a named step that does not fail the gate ("red, the known pause"), a tree with it
 * holds the leg in its pair's pass. The other numbers are times of this tool on a machine, none of the game's.
 * `againS`: a Pause that still stands so long after a Resume is pressed on again (a stall in the very step of
 * the Resume lays the Pause anew: the rule working twice, not a dead control).
 * PICK (the ruling of 6:25 PM says "the first main that holds the cure" and not how the tool knows it): a tree
 * holds the cure when the file `cure` stands in it; the easiest to undo, one word here.
 * PICK (the ruling of 6:25 PM names "the named span" and leaves its length to this file): 20 s from the first
 * picture of the land. Why: the span must hold the level's first view, where the known pause is laid (the
 * prober measured it 1.35 to 6.12 s after the HUD was first laid, on this software card), and the ride's first
 * second beyond it; 20 s is forty of the plan's stall lengths and thrice the latest pause he saw.
 * PICK (the ruling of 6:32 PM says "the ride's first second" and not on which clock): the ride's own clock, the
 * steps of one second (the data's stepHz); the known pause stands at step 7 or 8 whatever the card's speed.
 * THE SOFTWARE CARD (the ruling of 6:32 PM: "If the software card makes the leg useless by that (more pauses than
 * play), say so with the counts and I rule again"; said with the counts Dec 3, 9:35 PM MT; the lead's ruling of
 * 9:56 PM MT: yes, with three bounds): while the browser draws by software (no --gpu) the leg is red only by what
 * no frame's length makes: no ride begun, no step taken, a drive that is not the page's own clock, a page fault,
 * an outside address, a Pause with no frame over the stall length before it, a `focusLost` or `pause` no Pause
 * seen stands for. A Pause after a measured frame over the stall length, in the first second or later, and a
 * Pause not left are counted and named in the record. Why: MEASURED on this card, the leg read the same on main
 * and on the cure in every condition (alone, under load, under the browser's CPU throttle): its ordinary frames
 * stand within a factor of two of the stall length. The bounds: (a) the leg's record (`firstSecond`) and its line
 * say in words that the first-second rule was NOT JUDGED on a software card, never a bare green a reader could
 * take for "the pause at the start is gone"; (b) what holds the cure is tests/app/frame-clock.test.ts, and
 * whether the start's Pause is gone on a real machine is UNKNOWN by this leg until a real card rides it; (c) "red
 * first by the known pause" was an order this machine can not give, and is taken back. On a real card (--gpu)
 * the rulings of 6:25 and 6:32 PM stand whole. To undo: `software` false where the legs are ridden.
 */
export const REAL_FRAMES = { pairs: ['wide-keyboard', 'phoneUpright-touch'], cure: 'src/app/frame-clock.ts', spanS: 20, lookMs: 100, patienceS: 120, againS: 2, before: 2 };

/**
 * The browser's window of a real-frames leg: the device's own, as a player's browser gives it. The plain
 * address has no word of the capture in it, so the page reads its window from the browser (src/app/game.ts,
 * realWindow) and lays it by the window rule (LR515 (c), (d)): the points of the window and its scale must be
 * the device's, or a phone is laid as a large window of no device (the prober's row of Dec 5, 2026, 12:04 AM
 * MT: 1179 by 2556 at a scale of one, a small HUD in a tall field). The scale is the reference shape's own
 * (windowSpecs, `deviceScale`, the plan's shapes); the pictures stay the window's pixels.
 * PICK (the lead's word of Dec 5, 2026, 12:34 AM MT, "the phone's address laid as the play routes lay it",
 * names the end and not the way): the browser is given the points and the scale, and the page is told nothing.
 * The system's insets of a real phone are not given: a headless browser has none (said in the report).
 * @param {{ name: string, width: number, height: number, deviceScale?: number }} window
 */
export function frameWindow(window) {
  const scale = window.deviceScale;
  if (typeof scale !== 'number' || !(scale >= 1) || window.width % scale !== 0 || window.height % scale !== 0) {
    throw new Error(`The window "${window.name}" (${window.width} by ${window.height}) is no whole count of points at its scale (${scale}): the plan's reference shapes give each window a scale that divides it.`);
  }
  return { viewport: { width: window.width / scale, height: window.height / scale }, deviceScaleFactor: scale };
}

/**
 * Whether the browser of a real-frames leg gives the page a finger: where the window's device has one, or the
 * leg's input is the finger (the page takes a touch only from a browser that has touch).
 * @param {{ touch?: boolean }} window
 * @param {string} input
 */
export function frameTouch(window, input) {
  return window.touch === true || input === 'touch';
}

/**
 * What a real-frames leg says of the window the page laid (the keeper's row O3484: "print in every log the
 * family and the scale the page laid; a ride whose family is not the named window's own stops with a word").
 * The plain address reads its window from the browser and lays a family by its points and its touch alone, so
 * what the page laid is READ (laidOf, tools/lib/game-page.mjs) and held against the window's own family, the
 * data's (deviceWindow). `text`: how the leg opened the window, the family and the scale the page laid, the
 * window's own family: in the leg's line and its record, always. `fault`: null on the window's own family;
 * else the words the leg stops with, before its Ride is pressed.
 * PICK (the row names "the named window's own" family, and no window by a finger its device has not): the
 * own family is the WINDOW's for every input. The pair wide-touch, which no leg rides unless --pairs names
 * it, gives the computer's window a finger, and the window rule lays a touch window as no computer
 * (src/core/window.ts): such a leg stops with the word, as a leg of any other pair would. TO UNDO: reckon the
 * own family by window and input here, and hold it in tests/capture/playproof-laid.test.ts.
 * @param {{ name: string, width: number, height: number, touch?: boolean, deviceScale?: number }} window
 * @param {string} input
 * @param {{ family: string | null, scale: number | null } | null | undefined} laid
 * @returns {{ own: string, ok: boolean, text: string, fault: string | null }}
 */
export function frameLaid(window, input, laid) {
  const own = deviceWindow(window.name).family;
  const opened = frameWindow(window);
  const family = laid?.family ?? null;
  const ok = family === own;
  const text = `opened at ${opened.viewport.width} by ${opened.viewport.height} points at ${opened.deviceScaleFactor} px a point, ${frameTouch(window, input) ? 'touch' : 'no touch'}; the page laid the family ${family} at scale ${laid?.scale ?? null}; the window's own family is ${own}`;
  return { own, ok, text, fault: ok ? null : `${NOT_OWN_FAMILY}: the page laid the family ${family} and the window's own is ${own}; the leg is not ridden and nothing of it is measured` };
}

/**
 * The built site a run of the legs alone rides where it is not this tree's own dist/ (--site DIR): the folder,
 * whole, or null where the word is not given. Only with --frames, never under --gate and never with --fake:
 * every other run rides this tree's own build (the gate's record names the tree's own site: GATE_TIME, distSum)
 * or the site it makes for itself.
 * @param {{ site?: unknown, frames?: unknown, fake?: unknown }} a the command's words
 * @param {string | null} gate the gate's phase, null where none is asked
 */
export function framesSite(a, gate) {
  if (a.site === undefined) return null;
  if (gate !== null || !a.frames || a.fake) throw new Error('--site is for the real-frames legs alone (--frames, no --gate, no --fake): every other run rides this tree\'s own build or the site it makes.');
  if (typeof a.site !== 'string') throw new Error('--site takes a folder after it: the built site to ride.');
  const dir = isAbsolute(a.site) ? a.site : at(a.site);
  if (!existsSync(join(dir, 'index.html'))) throw new Error(`--site: ${dir} holds no index.html: it is no built site.`);
  return dir;
}

/**
 * The word of a run's opening line for the site it rides: the fake page the run makes, the built folder of
 * --site by its whole path (never "dist/": it is not this tree's own build), or this tree's own build.
 * @param {boolean} fake whether the run makes and rides the fake page
 * @param {string | null} otherSite the folder of --site (framesSite), null where the word is not given
 */
export function siteSaid(fake, otherSite) {
  if (fake) return 'FAKE PAGE (tests/capture/fake/): the app is not proven by this run';
  if (otherSite !== null) return `THE BUILT SITE OF ${otherSite} (--site), not this tree's own build`;
  return 'the built site (dist/)';
}

/**
 * The pairs a run of the legs alone rides (--frames with no --gate): the leg's two, or each pair --pairs names,
 * in the grid's order. Under --gate the leg stays with its two pairs.
 * @param {string | null | undefined} asked the word of --pairs, a list by commas
 */
export function framePairs(asked) {
  if (typeof asked !== 'string') return [...REAL_FRAMES.pairs];
  const grid = gatePairs();
  const names = asked.split(',');
  const unknown = names.filter((n) => !grid.includes(n));
  if (unknown.length) throw new Error(`--pairs names no pair of the grid: ${unknown.join(', ')}. The pairs are: ${grid.join(', ')}.`);
  return grid.filter((p) => names.includes(p));
}

/**
 * The script the leg's page runs before its own: it keeps every picture frame of the page as
 * [time ms, gap to the frame before ms, the screen's id, the ride's steps (-1 with no run)]. It reads; it sends nothing.
 */
export function framesScript() {
  return `(() => {
    const seen = { frames: [] };
    window.__proofFrames = seen;
    let last = null;
    const frame = (t) => {
      requestAnimationFrame(frame);
      let id = ''; let step = -1;
      try {
        const s = window.showcase;
        if (s && typeof s.screen === 'function') { id = s.screen().id; const c = s.clock(); step = c === null ? -1 : c.step; }
      } catch { id = ''; }
      seen.frames.push([t, last === null ? 0 : t - last, id, step]);
      last = t;
    };
    requestAnimationFrame(frame);
  })();`;
}

/**
 * The Pauses of a ride's frames, each with its cause. `frames` are the recorder's, from the first picture of
 * the land on. A Pause is laid at the first frame that shows the Pause screen after one that did not; the frame
 * that made it is one of the `before` frames ahead of that one (the recorder reads a frame before the page
 * steps in it, so the stalled frame is the one before the first that shows Pause).
 * @param {[number, number, string, number][]} frames
 * @param {{ pauseId: string, stallMs: number, hz: number, before?: number, software?: boolean }} rules
 * @returns {{ atMs: number, step: number, frameMs: number, early: boolean, cause: 'first' | 'stall' | 'none' }[]}
 */
export function framePauses(frames, { pauseId, stallMs, hz, before = REAL_FRAMES.before, software = false }) {
  const pauses = [];
  for (let i = 1; i < frames.length; i++) {
    if (frames[i][2] !== pauseId || frames[i - 1][2] === pauseId) continue;
    const frameMs = Math.max(...frames.slice(Math.max(0, i - before), i).map((f) => f[1]));
    const step = frames[i][3];
    const early = step < hz;
    // On a software card (REAL_FRAMES, the software card) a frame over the stall length is the card's, in the first second too.
    const cause = early && !(software && frameMs > stallMs) ? 'first' : frameMs > stallMs ? 'stall' : 'none';
    pauses.push({ atMs: frames[i][0] - frames[0][0], step, frameMs, early, cause });
  }
  return pauses;
}

/** What a leg's record says of the first-second rule (REAL_FRAMES, the software card, bound a). */
export const FIRST_SECOND = { judged: 'judged', notJudged: 'NOT JUDGED: a software card (no --gpu); whether the start\'s Pause is gone on a real machine is UNKNOWN by this leg' };
/** The word of a leg, or of the legs together, that is not red: never a bare green where the first second was not judged. */
export const framesGreen = (software) => (software ? 'GREEN BUT THE FIRST SECOND NOT JUDGED (a software card)' : 'GREEN');

/**
 * The leg's word. Red by a Pause of the ride's first second, by a Pause without cause, by an input of the rules
 * the proof did not send and no Pause seen stands for, by a Resume that did not leave Pause, and by a span that
 * did not hold the ride's first second (a leg that saw nothing says nothing). `known`: red by the first-second
 * Pause alone, the fault of main before the screens' cure.
 * On a software card (`software`, REAL_FRAMES, the software card) what a frame's length makes is counted and named, never red.
 * @param {{ pauses: { atMs: number, step: number, frameMs: number, cause: string }[], inputs: { type: string }[], steps: number, hz: number, stallMs: number, stuck?: boolean, others?: string[], software?: boolean }} read
 */
export function framesVerdict({ pauses, inputs, steps, hz, stallMs, stuck = false, others = [], software = false }) {
  const s = (ms) => (ms / 1000).toFixed(2);
  const first = pauses.filter((p) => p.cause === 'first').map((p) => `Pause laid with no press in the ride's first second (${s(p.atMs)} s after the land's first picture, step ${p.step} of the second's ${hz}; the longest frame before it ${Math.round(p.frameMs)} ms)`);
  const faults = [...others];
  for (const p of pauses.filter((q) => q.cause === 'none')) faults.push(`Pause laid with no press and no frame over the stall length before it (${s(p.atMs)} s after the land's first picture, step ${p.step}; the longest frame before it ${Math.round(p.frameMs)} ms of the stall's ${Math.round(stallMs)} ms)`);
  const unsent = { focusLost: inputs.filter((i) => i.type === 'focusLost').length, pause: inputs.filter((i) => i.type === 'pause').length };
  if (unsent.pause > 0) faults.push(`the rules took ${unsent.pause} input(s) \`pause\` the proof did not send`);
  if (unsent.focusLost > 0 && pauses.length === 0) faults.push(`the rules took ${unsent.focusLost} input(s) \`focusLost\` the proof did not send, and no Pause was seen`);
  const counted = pauses.filter((p) => p.cause === 'stall');
  // On a software card a Pause not left and a span the card's Pauses ate are the card's: named, never red.
  const named = [];
  const notLeft = 'Resume, pressed more than once by the device, did not leave Pause by the span\'s end';
  if (stuck) (software ? named : faults).push(notLeft);
  // A leg already stopped by a fault (others) is not also told that its span saw nothing: `faults` holds it.
  if (first.length === 0 && faults.length === 0 && steps < hz) (software && counted.length > 0 && steps > 0 ? named : faults).push(`the span did not hold the ride's first second (${steps} steps of ${hz}): the leg saw nothing`);
  return { red: first.length + faults.length > 0, known: first.length > 0 && faults.length === 0, faults: [...first, ...faults], counted, named, unsent, firstSecond: software ? FIRST_SECOND.notJudged : FIRST_SECOND.judged };
}

/**
 * What the gate's own line says of the legs its pairs hold: how many rode and how many are green, and where a
 * software card rode them, that the first-second rule was NOT JUDGED (the lead's ruling of Dec 3, 9:56 PM MT,
 * bound a: the gate's PASS is never read as "the pause at the start is gone"). Nothing where no pair holds a leg.
 * @param {{ frames?: { red: boolean, firstSecond?: string } }[]} pairs
 */
export function framesOfGate(pairs) {
  const legs = pairs.filter((p) => p.frames).map((p) => p.frames);
  if (legs.length === 0) return '';
  const notJudged = legs.filter((l) => l.firstSecond !== FIRST_SECOND.judged).length;
  return `; the real-frames leg: ${legs.filter((l) => !l.red).length} of ${legs.length} green${notJudged ? `, the first-second rule ${FIRST_SECOND.notJudged}` : ''}`;
}

/** The leg's line of one pair. `joins`: the tree holds the cure, and the leg is in its pair's pass. */
export function framesLine(leg, joins) {
  const word = !leg.red ? framesGreen(leg.software === true) : joins ? 'RED' : leg.known ? 'red, the known pause' : 'red';
  const s = (ms) => (ms / 1000).toFixed(1);
  const rode = leg.frames === undefined ? '' : `: ${leg.steps} steps in ${leg.frames} frames over ${s(leg.rodeMs)} s (longest ${Math.round(leg.longestMs)} ms, ${leg.overStall} over the stall's ${Math.round(leg.stallMs)} ms), ${s(leg.pausedMs)} s of them in Pause; ${leg.counted.length} Pause(s) laid right after a frame over the stall length and pressed on${leg.counted.length ? ` (${leg.counted.map((p) => `${s(p.atMs)} s, step ${p.step}${p.early ? ', in the first second' : ''}, the frame ${Math.round(p.frameMs)} ms`).join('; ')})` : ''}, Resume pressed ${leg.resumes ?? 0} time(s) by the device; the rules' inputs the proof did not send: focusLost ${leg.unsent.focusLost}, pause ${leg.unsent.pause}`;
  return `playproof: FRAMES ${word}  ${leg.pair}  ${leg.lay ?? 'what the page laid was NOT READ'}; the plain address by the page's own frames, Ride by the ${leg.input}, nothing sent for ${leg.spanS} s${leg.throttle ? ` (under the browser's CPU throttle of ${leg.throttle})` : ''}${rode}${leg.faults.length ? ` | ${leg.faults.join('; ')}` : ''}${leg.software ? ` | the first-second rule ${FIRST_SECOND.notJudged}; what the card's frames' length made is counted and named, not red${leg.named?.length ? ` (${leg.named.join('; ')})` : ''}` : ''}${leg.red && !joins ? ` | a named step: this tree does not hold the cure (${REAL_FRAMES.cure}), and the gate is not failed by it` : ''}`;
}

// ----------------------------------------------------------------------------------------------------------
// The page.

/** Calls window.showcase.<call>(...given) in the page and gives what it gives. */
function call(page, name, ...given) {
  return page.evaluate(([n, a]) => window.showcase[n](...a), [name, given]);
}

/** The calls of the frame interface this proof stands on. */
const NEEDED_CALLS = ['openScreen', 'controls', 'screen', 'layout', 'renderGame', 'gamePng', 'advance', 'advanceUntil', 'clock', 'run', 'gameReplay', 'stateHash', 'seedNextRun', 'loadReplay', 'toTick', 'checkReplay', 'info'];

async function openPage(browser, baseUrl, window, input) {
  // The viewport is the window's size in device pixels at a device scale factor of 1 (Phase 0's convention).
  // PICK (the plan's reference shapes give the wide window no touch; the proof's pairs ask for touch on
  // every window): a finger needs a screen that takes one, so the page of a touch pair is opened with touch
  // and the window stays the named one, with or without touch.
  const context = await browser.newContext({
    viewport: { width: window.width, height: window.height }, deviceScaleFactor: 1, hasTouch: window.touch || input === 'touch',
    colorScheme: 'dark', reducedMotion: 'no-preference',
  });
  const outside = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  await context.addInitScript(padScript());
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
  await page.goto(`${baseUrl}${SEAM.url(window.name)}`, { waitUntil: 'load' });
  await page.evaluate(() => window.showcase.ready);
  const missing = await page.evaluate((names) => names.filter((n) => typeof window.showcase[n] !== 'function'), NEEDED_CALLS);
  if (missing.length) {
    await context.close();
    throw new Error(`The page at ${SEAM.url(window.name)} has no frame interface of the game (window.showcase lacks ${missing.join(', ')}): the app is not in this build, or it does not call installGameInterface (src/capture/game-interface.ts).`);
  }
  const cdp = await context.newCDPSession(page);
  // Closed once: a ride stopped at its time (withinTime) closes its page before the pair's own closing.
  let closed = false;
  return { page, context, cdp, outside, faults, close: async () => { if (!closed) { closed = true; await context.close(); } } };
}

/** A point of the canvas, given in device pixels of the game's window, as a point of the page. */
async function pagePoint(page, x, y) {
  return page.evaluate(([px, py]) => {
    const canvas = document.querySelector('canvas');
    const r = canvas.getBoundingClientRect();
    const layout = window.showcase.layout();
    return { x: r.left + (px * r.width) / layout.widthPx, y: r.top + (py * r.height) / layout.heightPx };
  }, [x, y]);
}

const centre = (c) => ({ x: c.x + c.width / 2, y: c.y + c.height / 2 });

/**
 * One press of a finger at a control's middle, as the touch driver below presses (the same two events, a
 * picture frame after each): for a tool that presses on from screen to screen and steers nothing (the clip of
 * a route, tools/views.mjs). `cdp` is the page's session (context.newCDPSession(page)).
 * @param {import('playwright-core').Page} page
 * @param {{ send: (method: string, params: object) => Promise<unknown> }} cdp
 * @param {{ x: number, y: number, width: number, height: number }} control
 */
export async function fingerPress(page, cdp, control) {
  const p = centre(control);
  const at = await pagePoint(page, p.x, p.y);
  const frame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done(null))));
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x: at.x, y: at.y, id: 1 }] });
  await frame();
  await cdp.send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
  await frame();
}

function needControl(controls, id, what) {
  const control = id === null ? null : controls.find((c) => c.id === id);
  if (!control) throw new Error(`The screen gives no control for ${what}${id ? ` ("${id}")` : ''}; it gives: ${controls.map((c) => c.id).join(', ') || 'none'}.`);
  return control;
}

/**
 * The device under test. Each gives press(control, controls, screen, look), steer(x, y), rest(), saw(screen,
 * controls) for every picture the proof draws, and a count of its events. `look` gives the screen and its
 * controls afresh; a press gives false when the control went or takes no press by the time the focus is there.
 */
/**
 * The finger of the play proof for a tool that rides a page by a tape of its own (the level of a clip of a
 * route, tools/views.mjs): the touch device below as it stands, with its steer(x, y), press(control) and
 * rest(). `grid` is the rules' steering grid, `stick` what stickRules gives of them.
 * @param {{ page: import('playwright-core').Page, cdp: { send: (method: string, params: object) => Promise<unknown> } }} opened
 */
export function fingerDevice(opened, grid, stick) {
  return driver('touch', opened, grid, stick);
}

export function driver(input, { page, cdp }, grid, stick, settle = null, { fake = false } = {}) {
  const sent = { events: 0 };
  // The focus of the keys and the controller is read from the page (window.showcase.focus(), a thin call onto
  // Game.focus(); the lead's ruling of Dec 2, 11:06 PM MT, point 2). The follower above reckons it beside the
  // reading, as the app keeps it: it stands in where the page says null (no key and no button used yet: a
  // Confirm then lands on the first control) and it says how often the page moved its focus by itself. The
  // app asks for its focus at a picture only once a key or a button was the last device: `used` says when.
  // The app's rule for a new moment of a screen is one of two until the screens' change has landed (focusFollower,
  // throughMoments): a follower of each, and the page moved its focus by itself only where neither has it there.
  const followers = [focusFollower(), focusFollower(SEAM.noFocus, { throughMoments: true })];
  const focus = {
    on: (screen, controls) => followers.map((f) => f.on(screen, controls)),
    move: (screen, controls, step) => { for (const f of followers) f.move(screen, controls, step); },
    set: (screen, controls, read) => { for (const f of followers) f.set(screen, controls, read); },
  };
  let used = false;
  const saw = (screen, controls) => { if (used) focus.on(screen, controls); };
  const readFocus = () => call(page, 'focus');
  /**
   * Goes to a control one move at a time, with the controls of each moment, and confirms on it.
   * `cut` (row O3119, bring below): the control is one its list cuts, which the page gives as not enabled and
   * its focus goes to all the same; it is followed as one that takes a press, `confirm` is then the picture
   * that lets the page move its list, and a focus that does not come to it is said by false and not thrown.
   */
  const walk = async (what, control, controls, screen, look, next, confirm, cut = false) => {
    if (SEAM.noFocus.includes(control.id)) throw new Error(`The ${what} has no way to the control ${control.id}.`);
    const seen = (all) => (cut ? all.map((c) => (c.id === control.id ? { ...c, enabled: true } : c)) : all);
    let inPlace = false;
    for (let moved = 0; ; moved++) {
      const read0 = moved === 0 || !look ? { screen, controls } : await look();
      const now = { screen: read0.screen, controls: seen(read0.controls) };
      if (!now.controls.some((c) => c.id === control.id && c.enabled)) return false;
      const reckoned = focus.on(now.screen, now.controls);
      // The page's focus, read: null where no key and no button was used yet (a press then takes the first
      // control, as the follower has it).
      const read = await readFocus();
      if (read !== null) sent.focus = 'read';
      else sent.focus ??= 'reckoned';
      // Where the page's focus is not where the proof's presses alone would have put it, the page moved it
      // by itself (a stick held into a hand that was not at rest first, for one): counted, and followed.
      if (read !== null && !reckoned.includes(read)) sent.focusApart = (sent.focusApart ?? 0) + 1;
      // Each follower is brought to the page's word; where the page gives none, the rule of main stands in.
      if (read !== null) focus.set(now.screen, now.controls, read);
      // Never walk to START: even one step can pick a different level and replace START with its
      // lock line. The focus alone is not a selection (a pointer may have picked another seal).
      // Check the actual page again, together, before the one allowed Confirm. No map-style retry.
      // Only an explicit --fake run has a synthetic Land view with START as its sole stop.
      if (!fake && SEAM.landStart(screen, control.id)) {
        if (!look || !control.enabled || !SEAM.confirmedFrom(screen, control.id, read)
          || !controls.some((c) => c.id === read && c.enabled)) return false;
        const selected = await page.evaluate(([seal, start, from]) => {
          const api = window.showcase;
          if (api.screen().id !== from || api.focus() !== seal) return false;
          const current = api.controls();
          const placed = window.game?.placed?.(seal);
          return placed?.picked === true && !placed.unseen
            && [seal, start].every((id) => current.some((c) => c.id === id && c.enabled));
        }, [read, control.id, screen.id]);
        if (!selected) return false;
        await confirm();
        return (await look()).screen.id === 'loadout';
      }
      if ((read ?? reckoned[0]) === control.id) { await confirm(); return true; }
      // A control pressed by a Confirm where the focus stands (SEAM.confirmedFrom: the World Map's ENTER, from
      // the plaque of the land in focus): the Confirm is made in place, once. Where the screen still stands
      // after it, the page took it for the control in focus alone (a build of the rule before, where a Confirm
      // on a plaque picks the land): the walk then goes on to the control as it did.
      if (!inPlace && SEAM.confirmedFrom(now.screen, control.id, read ?? reckoned[0])) {
        inPlace = true;
        await confirm();
        const after = look ? await look() : null;
        if (after === null || after.screen.id !== now.screen.id) return true;
        moved -= 1;
        continue;
      }
      // The page's own focus did not come to the control in a round of moves and one more: said with the screen
      // and where the page's focus stands, so the line names the page's part (a focus that a move does not leave).
      if (moved > now.controls.length && cut) return false;
      if (moved > now.controls.length) throw new Error(`The ${what} has no way to the control ${control.id}: on the screen ${now.screen.id}/${now.screen.moment} the focus stands on ${read ?? reckoned[0]} after ${moved} moves${read !== null ? ' (the page\'s own focus, read)' : ''}.`);
      await next();
      focus.move(now.screen, now.controls, 1);
    }
  };

  if (input === 'keyboard') {
    let held = [];
    // `settle`: on a page that moves by its own clock (the real-frames leg) a key is taken with the page's next picture.
    const tap = async (code) => { await page.keyboard.press(code); if (settle) await settle(); used = true; sent.events += 2; };
    return {
      sent,
      saw,
      async press(control, controls, screen, look) {
        if (SEAM.controls.isCard(control.id) && screen.id === SEAM.screens.hand) { await tap(SEAM.keys.card(controls.filter((c) => SEAM.controls.isCard(c.id)).findIndex((c) => c.id === control.id))); return true; }
        return walk('keyboard', control, controls, screen, look, () => tap(SEAM.keys.next), () => tap(SEAM.keys.confirm));
      },
      // A card its list cuts (row O3119): the focus goes to it, and one picture lets the page move its list to it.
      bring(control, controls, screen, look, { show }) {
        return walk('keyboard', control, controls, screen, look, () => tap(SEAM.keys.next), show, true);
      },
      async steer(x, y) {
        const want = keysOf(x, y);
        for (const code of held.filter((k) => !want.includes(k))) { await page.keyboard.up(code); sent.events += 1; }
        for (const code of want.filter((k) => !held.includes(k))) { await page.keyboard.down(code); used = true; sent.events += 1; }
        held = want;
      },
      pause: () => tap(SEAM.keys.pause),
      resume: () => tap(SEAM.keys.pause),
      async rest() { await this.steer(0, 0); },
    };
  }

  if (input === 'touch') {
    let finger = null;
    // PICK (a property of the proof, no number of the game): the proof waits one picture frame after each
    // touch event. The browser hands a finger's move to the page with its next picture frame, not when the
    // event is sent (measured: without this wait the page took 72 of 247 moves).
    const frame = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => done(null))));
    // The finger's point goes to the page as it is reckoned, not rounded to a whole pixel: the stick's reach
    // is some hundred pixels and the steering grid far finer, so a whole pixel is several numbers of the
    // grid (measured on the wide window: 334 of 5,854 steers number for number with whole pixels, 5,806 of
    // 5,806 without the rounding; the page reads a finger's point in parts of a pixel).
    const touch = async (type, points) => { await cdp.send('Input.dispatchTouchEvent', { type, touchPoints: points.map((p) => ({ x: p.x, y: p.y, id: 1 })) }); await frame(); sent.events += 1; };
    const lift = async () => { if (finger !== null) { await touch('touchEnd', []); finger = null; } };
    return {
      sent,
      saw() {},
      async press(control) {
        // One finger: it leaves the stick to press, as a thumb does.
        await lift();
        const p = centre(control);
        const at = await pagePoint(page, p.x, p.y);
        await touch('touchStart', [at]);
        await touch('touchEnd', []);
        return true;
      },
      // A card its list cuts (row O3119): the finger drags the list by its roads (fingerRoads), one picture is
      // drawn, and the page's own word says whether its list moved.
      async bring(control, controls, screen, look, { list, by, show, lists }) {
        await lift();
        for (const road of fingerRoads(list, by)) {
          const from = await pagePoint(page, road.from.x, road.from.y);
          const to = await pagePoint(page, road.to.x, road.to.y);
          await touch('touchStart', [from]);
          for (let i = 1; i <= DRAG_MOVES; i++) await touch('touchMove', [{ x: from.x + ((to.x - from.x) * i) / DRAG_MOVES, y: from.y + ((to.y - from.y) * i) / DRAG_MOVES }]);
          await touch('touchEnd', []);
        }
        await show();
        const now = (await lists()).find((l) => l.name === list.name);
        return now !== undefined && now.at !== list.at;
      },
      async steer(x, y) {
        if (x === 0 && y === 0) return lift();
        if (finger === null) {
          const layout = await call(page, 'layout');
          const c = SEAM.stickLandsAt(layout, stick.zonePct);
          // The stick as it stands on the page when the finger lands: the app sets its reach anew at each landing.
          const now = await stickOnPage(page);
          if (now === null) throw new Error('the page gives no door to the touch stick\'s size and sensitivity (window.game.core.store.setting, window.game.core.window)');
          finger = { down: await pagePoint(page, c.x, c.y), reach: null };
          const far = await pagePoint(page, c.x + SEAM.stickReachPx(layout, { radiusPt: stick.radiusPt(now.size), deviceScale: now.deviceScale, sensitivity: now.sensitivity }), c.y);
          finger.reach = far.x - finger.down.x;
          await touch('touchStart', [finger.down]);
        }
        const off = stickOffset(x, y, grid, finger.reach);
        await touch('touchMove', [{ x: finger.down.x + off.dx, y: finger.down.y + off.dy }]);
      },
      async pause(controls) { await this.press(needControl(controls, SEAM.controls.pause, 'Pause')); },
      async resume(controls) { await this.press(needControl(controls, SEAM.controls.resume(controls), 'Resume')); },
      rest: lift,
    };
  }

  // The controller: its state is set in the page, and the page reads it when asked for steps. The stick
  // stays held through a hand, a chest and a menu, as a player's does (the lead's ruling of Dec 2, 11:06 PM MT).
  const poll = () => call(page, 'advance', SEAM.pad.pollSteps);
  const button = async (index) => {
    await page.evaluate((i) => window.__proofPad.button(i, true), index);
    await poll();
    await page.evaluate((i) => window.__proofPad.button(i, false), index);
    await poll();
    used = true;
    sent.events += 2;
  };
  return {
    sent,
    saw,
    connect: () => page.evaluate(() => window.__proofPad.connect()),
    press(control, controls, screen, look) {
      return walk('controller', control, controls, screen, look, () => button(SEAM.pad.next), () => button(SEAM.pad.confirm));
    },
    // A card its list cuts (row O3119): as the keys.
    bring(control, controls, screen, look, { show }) {
      return walk('controller', control, controls, screen, look, () => button(SEAM.pad.next), show, true);
    },
    async steer(x, y) {
      await page.evaluate((values) => window.__proofPad.axes(values), axesOf(x, y, grid));
      if (x !== 0 || y !== 0) used = true;
      sent.events += 1;
    },
    pause: () => button(SEAM.pad.pause),
    resume: () => button(SEAM.pad.pause),
    async rest() { await this.steer(0, 0); },
  };
}

/** Draws one picture and keeps it. The proof draws nowhere else. */
async function still(page, dir, name, stills) {
  let bytes;
  try {
    bytes = pngBytes(await call(page, 'gamePng'));
  } catch {
    await call(page, 'renderGame');
    bytes = await page.screenshot({ type: 'png' });
  }
  const file = join(dir, `${String(stills.length + 1).padStart(2, '0')}-${name}.png`);
  mkdirSync(at(dir), { recursive: true });
  writeFileSync(at(file), bytes);
  stills.push(file);
}

/**
 * One route, from its Title moment to results, by one device. Gives the route's record; throws with the
 * reason when the page does not go where the route goes.
 */
// The three bounds below are the proof's own, kept here in one place and named in the report: no line of the
// plan holds them and none is a number of the game. They change how long the proof waits and what it counts,
// never a run.
/** PICK: how many steps the page may take in one call while the state-reading rider has nothing to send. */
const LIVE_CHUNK = 600;
/** PICK: how far a heading the page took may lie from the rider's and still count as his, in units of the steering grid. It is counted for the report only. */
const STEER_NEAR = 10;
/**
 * Of the steers a state-reading rider gave (`asked`: each with its step and its x, y on the steering grid),
 * how many the page took, by the steer inputs of the page's own replay: `asGiven`, the heading the page took
 * at that step or the next lies within STEER_NEAR of the rider's on each axis (a stick gives 384 where he
 * said 383); `exact`, it is the rider's number for number.
 */
export function steersTaken(asked, inputs) {
  const took = new Map();
  for (const i of inputs) if (i.type === 'steer') took.set(i.tick, i);
  const near = (e, t, by) => t !== undefined && Math.abs(t.x - e.x) <= by && Math.abs(t.y - e.y) <= by;
  const count = (by) => asked.filter((e) => near(e, took.get(e.step), by) || near(e, took.get(e.step + 1), by)).length;
  return { asked: asked.length, asGiven: count(STEER_NEAR), exact: count(0) };
}

/** PICK: how many times running the rider may give one answer on one screen before the proof says the page does not take it. */
const LIVE_STALL = 600;

/** The route must not try START again after the device refused it or Confirm left the Land view standing. */
export async function pressRouteLead(device, screen, controls, id, look) {
  const pressed = await device.press(needControl(controls, id, `the way on from ${screen.id}`), controls, screen, look);
  if (pressed === false && SEAM.landStart(screen, id)) throw new Error('The selected level did not open Loadout from the Land view.');
}

export async function playRoute(opened, device, tape, routeName, dir, live = null) {
  const { page } = opened;
  const route = SEAM.routes[routeName];
  const stills = [];
  const met = [];
  const laid = new Set();
  // Every picture the proof draws goes through here: the app asks for its focus at a picture, so the device
  // that follows the focus is told the screen and the controls of that moment.
  const picture = async (draw) => {
    const out = await draw();
    device.saw(await call(page, 'screen'), await call(page, 'controls'));
    return out;
  };
  const keep = (name) => picture(() => still(page, dir, name, stills));
  /** The screens of the route with the step each stood from, in their order (the last is the one that stands). */
  const stood = [];
  const meet = async (screen, clock) => {
    const key = screen.id;
    if (stood[stood.length - 1]?.id !== key) stood.push({ id: key, step: clock?.step ?? 0 });
    laid.add(`${screen.id}/${screen.moment}`);
    if (met.includes(key)) return;
    met.push(key);
    await keep(`${routeName}-${key}${clock ? `-step${clock.step}` : ''}`);
  };
  // The app loads a screen's layout the first time the screen shows, and a picture waits for it: the
  // controls of a screen not yet drawn on this page are asked for after one picture.
  const controlsNow = async (screen) => {
    const key = `${screen.id}/${screen.moment}`;
    if (!laid.has(key)) { await picture(() => call(page, 'renderGame')); laid.add(key); }
    const controls = await call(page, 'controls');
    if (controls.length) return controls;
    // A screen that gives no control at all has not been laid yet: one picture, and the controls are asked for again.
    await picture(() => call(page, 'renderGame'));
    return call(page, 'controls');
  };
  /** The screen and its controls afresh, for a device that goes to a control one move at a time. */
  const look = async () => { const now = await call(page, 'screen'); return { screen: now, controls: await controlsNow(now) }; };

  // The seed of the rider's run, for the run this route starts from a screen.
  const seeded = await page.evaluate((seed) => {
    try { window.showcase.seedNextRun(seed); return true; } catch { return false; }
  }, tape.seed);
  let screen = await call(page, 'openScreen', route.screen, route.moment);
  for (let guard = 0; (await call(page, 'clock')) === null; guard++) {
    await meet(screen, null);
    const id = SEAM.lead(screen);
    if (id === null || guard > 12) throw new Error(`The route ${routeName} stands on the screen ${screen.id}${screen.moment ? `/${screen.moment}` : ''} and the proof knows no control that leads on.`);
    const controls = await controlsNow(screen);
    await pressRouteLead(device, screen, controls, id, look);
    // A press that the page takes only when asked for a step: one step, when nothing moved by itself.
    const stands = async () => { const now = await call(page, 'screen'); return now.id === screen.id && now.moment === screen.moment && (await call(page, 'clock')) === null; };
    if (await stands()) await call(page, 'advance', 1);
    // A press that starts a level asks the door for the level's land first, and the ride begins when the door
    // has answered (src/app/core.ts, R119, the lead's ruling of Dec 4, 2026, 2:58 PM MT; in main since trial
    // t43): until then the screen before stays and takes no press. A picture waits for what the page asked
    // for (src/app/game.ts, draw), so one picture, where nothing has moved yet, and the screen is read after it.
    if (await stands()) await picture(() => call(page, 'renderGame'));
    screen = await call(page, 'screen');
  }

  // The run. `clock` is read from the page after every action: the page counts the steps, not the proof.
  let clock = await call(page, 'clock');
  screen = await call(page, 'screen');
  const bound = live ? live.guard : tape.steps * 2 + 1;
  let next = 0;
  let picked = 0;
  let collected = 0;
  // The chest's choices the rider's own answer pressed (row O3074, countChestChoice), and `brought`: how often
  // the proof brought a card its list cut into view before the answer could be pressed (row O3119).
  const chestChoices = { pressed: 0, more: 0, notFirst: 0, brought: 0 };
  let aim = { x: 0, y: 0 };
  let steered = false;
  let minute = clock.minute;
  const started = Date.now();
  let advanceMs = 0;
  let asked = null;
  /** The answers of the state-reading rider that are no steering, with the step each was given at. */
  const answers = [];
  const advanceUntil = async (steps) => {
    const t = Date.now();
    const r = await call(page, 'advanceUntil', steps);
    advanceMs += Date.now() - t;
    screen = r.screen;
    clock = r.clock;
    if (clock !== null && clock.minute !== minute) {
      minute = clock.minute;
      if (!SEAM.screens.results.includes(screen.id)) await keep(`${routeName}-minute${String(minute).padStart(2, '0')}`);
    }
  };
  /** The lists of the screen laid, by the page's own door (src/app/game.ts `lists`); none on a page without it. */
  const listsNow = () => page.evaluate(() => (typeof window.game?.lists === 'function' ? window.game.lists() : []));
  const pressHere = async (id) => {
    const controls = await controlsNow(screen);
    const control = needControl(controls, id, `the screen ${screen.id}`);
    if (!control.enabled) return false;
    return (await device.press(control, controls, screen, look)) !== false;
  };

  // The rider who reads the page's state: he says what his device sends, the proof sends it, one step is taken.
  const optionsGiven = [];
  let textChanged = false;
  if (live) {
    await page.addScriptTag({ path: live.script });
    await page.evaluate((o) => window.__proofRider.start(o), riderStartOf(live, tape.seed));
    let same = 0;
    asked = [];
    let again = 0;
    let lastSaid = '';
    let relay = false;
    // --options: the player's option goes into the run as the contract's input 'options', through the
    // frame interface's queueInputs (the Settings screen's own control is the app's to give).
    // PICK (the lead's order of Dec 2, 8:51 PM MT, "a run with Reduce motion on, and one with Quick Chests
    // changed inside the run", names no moment): Reduce motion on from the first step; Quick Chests changed
    // after the first chest is collected.
    const give = async (body) => { await page.evaluate((i) => window.showcase.queueInputs([i]), { type: 'options', ...body, tick: 0 }); optionsGiven.push({ step: clock?.step ?? 0, ...body }); };
    if (live.options?.reduceMotion !== undefined) await give({ reduceMotion: live.options.reduceMotion });
    const relayNow = async () => { if (relay && clock !== null && SEAM.screens.run.includes(screen.id)) { await device.steer(aim.x, aim.y); relay = false; } };
    while (!SEAM.screens.results.includes(screen.id)) {
      if (clock === null) throw new Error(`The run is gone on the screen ${screen.id} before results.`);
      if (clock.step > bound) throw new Error(`No end after ${clock.step} steps, the riders' guard.`);
      await meet(screen, clock);
      const t = Date.now();
      const r = await page.evaluate((n) => window.__proofRider.ride(n), LIVE_CHUNK);
      advanceMs += Date.now() - t;
      screen = r.screen;
      clock = r.clock;
      if (clock !== null && clock.minute !== minute) {
        minute = clock.minute;
        if (!SEAM.screens.results.includes(screen.id)) await keep(`${routeName}-minute${String(minute).padStart(2, '0')}`);
      }
      await relayNow();
      // --text-change PCT: the Text size is changed once inside the run; the app then sends the rules the
      // input 'view' with the strip's new height (work/CAMERA.md), and the replay holds it.
      // PICK (work/CAMERA.md names the input and no moment for a proof of it): at the first new minute.
      if (live.textChange !== undefined && !textChanged && clock !== null && clock.minute > 0 && SEAM.screens.run.includes(screen.id)) {
        await page.evaluate((pct) => window.showcase.setTextSize(pct), live.textChange);
        textChanged = true;
      }
      if (live.options?.quickChests !== undefined && optionsGiven.length === 0 && collected > 0 && clock !== null && SEAM.screens.run.includes(screen.id)) await give({ quickChests: live.options.quickChests });
      if (r.inputs.length === 0) continue;
      await meet(screen, clock);
      const stoodAt = `${clock.step}`;
      // The control an answer of this round waited on with nothing pressed (stallWords), or null.
      let waited = null;
      for (const input of r.inputs) {
        if (input.type === 'steer') { aim = { x: input.x, y: input.y }; asked.push({ step: clock.step, x: aim.x, y: aim.y }); await device.steer(aim.x, aim.y); continue; }
        const controls = await controlsNow(screen);
        const answer = !ANSWER_KINDS.includes(input.type) ? null : { step: clock.step, hand: clock.handNo, stood: stood.length, type: input.type, position: input.type === 'pick' ? input.position : undefined, prompt: input.prompt, choice: input.prompt === 'chestChoice' ? JSON.stringify(input.choice ?? null) : undefined, rise: input.prompt === 'revive' ? input.rise : undefined };
        if (input.type === 'resume') await device.resume(controls);
        else {
          let id = null;
          let own = true;
          if (input.type === 'pick') { id = SEAM.controls.card(input.position); picked += 1; }
          else if (input.type === 'prompt' && input.prompt === 'chestCollect') { id = SEAM.controls.collect; collected += 1; }
          else if (input.type === 'prompt' && input.prompt === 'chestChoice') id = input.position >= 0 ? SEAM.controls.card(input.position) : SEAM.controls.notNow;
          // PICK (G's mail of Dec 2, 6:51 PM MT, names no control for the revive prompt): an answer the seam names no control for takes the first control of the screen that takes a press.
          let control = controls.find((c) => c.id === id && c.enabled) ?? null;
          if (control === null && input.type === 'prompt' && input.prompt.startsWith('chest')) {
            // A chest that is still being revealed has no Collect yet: its Skip when it shows one, the Continue of
            // the reveal of its change when that stands at rest, or the rider waits a step.
            // That press is the proof's own and no answer of the rider's: he gives his answer again after it.
            // No chest is collected by it: the count is of the Collects pressed.
            control = chestOwnPress(controls);
            own = false;
            if (input.prompt === 'chestCollect') collected -= 1;
            if (control === null) {
              // A card its list cuts is brought into view as a player brings it (row O3119, cutCardOf): the
              // proof's own doing and no answer of the rider's, who gives his answer again after it.
              const cut = typeof device.bring === 'function' ? cutCardOf(live, id, controls) : null;
              const list = cut === null ? null : cutByList(cut, await listsNow());
              if (list !== null && (await device.bring(cut, controls, screen, look, { list, by: bringBy(cut, list), show: () => picture(() => call(page, 'renderGame')), lists: listsNow })) !== false) { chestChoices.brought += 1; continue; }
              waited = { id, controls: controls.map((c) => ({ id: c.id, enabled: c.enabled })) };
              continue;
            }
          }
          control ??= controls.find((c) => c.enabled && !SEAM.noFocus.includes(c.id));
          if (!control) throw new Error(`The screen ${screen.id} gives no control for the rider's ${JSON.stringify(input)}; it gives: ${controls.map((c) => c.id).join(', ') || 'none'}.`);
          if (own && answer !== null) answers.push(answer);
          if (own) countChestChoice(chestChoices, input, controls);
          await device.press(control, controls, screen, look);
        }
        // A finger that pressed left the stick: the heading he holds is given again once the ride shows
        // (a finger that lands while a reward is open is no stick to the app).
        relay = true;
      }
      await advanceUntil(1);
      await relayNow();
      // An answer the page does not take is given again and again: the proof stops, it does not wait for the guard.
      const said = `${screen.id}/${JSON.stringify(r.inputs.filter((i) => i.type !== 'steer'))}`;
      again = said === lastSaid && r.inputs.some((i) => i.type !== 'steer') ? again + 1 : 0;
      lastSaid = said;
      if (again > LIVE_STALL) throw new Error(stallWords({ inputs: r.inputs, screen, again, step: clock?.step, waited }));
      same = `${clock?.step}` === stoodAt ? same + 1 : 0;
      if (same > LIVE_CHUNK) throw new Error(`The page takes no step on the screen ${screen.id} after the rider's ${JSON.stringify(r.inputs)}.`);
    }
  }

  while (!SEAM.screens.results.includes(screen.id)) {
    if (clock === null) throw new Error(`The run is gone on the screen ${screen.id} before results.`);
    if (clock.step > bound) throw new Error(`No end after ${clock.step} steps, twice the rider's ${tape.steps}.`);
    await meet(screen, clock);
    const step = clock.step;
    if (screen.id === SEAM.screens.hand) {
      // The rider's pick for this hand, at the rider's tick when the page stands before it; the first card
      // as soon as it can be pressed when the rider's run had no such hand.
      const pick = tape.picks[picked] ?? null;
      const handNo = clock.handNo;
      if (pick !== null && pick.tick > step) await advanceUntil(pick.tick - step);
      for (let tries = 0; screen.id === SEAM.screens.hand && clock.handNo === handNo; tries++) {
        if (tries > bound) throw new Error(`The hand ${handNo} takes no pick.`);
        const cards = (await controlsNow(screen)).filter((c) => SEAM.controls.isCard(c.id)).length;
        await pressHere(SEAM.controls.card(Math.min(pick?.position ?? 0, Math.max(0, cards - 1))));
        await advanceUntil(1);
      }
      picked += 1;
      steered = false;
      continue;
    }
    if (SEAM.screens.reveals.includes(screen.id)) {
      // The reveal of the change a chest made: the proof's own Skip, then its Continue; the chest's summary follows.
      const controls = await controlsNow(screen);
      const own = chestOwnPress(controls);
      if (own !== null) await device.press(own, controls, screen, look);
      await advanceUntil(1);
      steered = false;
      continue;
    }
    if (screen.id === SEAM.screens.chest) {
      await pressHere(SEAM.controls.collect);
      await advanceUntil(1);
      if (screen.id !== SEAM.screens.chest) collected += 1;
      steered = false;
      continue;
    }
    // The tape: every action whose tick has come. The last steering stands.
    let pause = null;
    while (next < tape.timed.length && tape.timed[next].tick <= step) {
      const e = tape.timed[next++];
      if (e.type === 'steer') { aim = { x: e.x, y: e.y }; steered = false; } else pause = e.type;
    }
    if (screen.id === SEAM.screens.pause) {
      // Paused by the tape: Resume at the tape's tick, or now when the tape has none left.
      const resume = tape.timed.slice(next).find((e) => e.type === 'resume') ?? null;
      if (pause !== 'resume' && resume !== null && resume.tick > step) { await advanceUntil(resume.tick - step); continue; }
      await device.resume(await controlsNow(screen));
      await advanceUntil(1);
      steered = false;
      continue;
    }
    if (!SEAM.screens.run.includes(screen.id)) throw new Error(`The run shows the screen ${screen.id}, which the proof has no device action for.`);
    if (!steered) {
      await device.steer(aim.x, aim.y);
      steered = true;
    }
    if (pause === 'pause') {
      await device.pause(await controlsNow(screen));
      await advanceUntil(1);
      continue;
    }
    const until = next < tape.timed.length ? tape.timed[next].tick - step : bound - step + 1;
    await advanceUntil(Math.max(1, until));
  }
  await device.rest();
  await meet(screen, clock);

  const run = await call(page, 'run');
  const file = await call(page, 'gameReplay');
  // Of the steers the state-reading rider gave, how many the page took as given (steersTaken, above).
  const steers = asked !== null ? steersTaken(asked, file.inputs) : null;
  // What the page took of the answers the state-reading rider gave.
  const taken = asked !== null ? { ...answersTaken(file.inputs, answers, stood), focus: device.sent.focus ?? 'none', focusApart: device.sent.focusApart ?? 0 } : null;
  // The view the run carries (work/CAMERA.md): the start's, and the inputs of type view the page recorded. The
  // proof writes neither: both go to the headless replay as the page recorded them.
  const viewInputs = file.inputs.filter((i) => i.type === 'view');
  const optionInputs = file.inputs.filter((i) => i.type === 'options');
  const options = { start: file.start?.options ?? null, given: optionsGiven, inputs: optionInputs.map((i) => ({ ...i })) };
  const view = { start: file.start?.view ?? null, inputs: viewInputs.length, withHudTop: viewInputs.filter((i) => i.hudTop !== undefined).length, list: viewInputs.slice(0, 4).map((i) => ({ ...i })) };
  return {
    route: routeName, words: route.words, seeded, screens: met, stills, end: run.end, steps: run.step, tick: run.tick, hash: run.hash, view, options,
    picked, collected, chestChoices, steers, answers: taken, askedSteers: process.env.PROOF_DEBUG ? asked : undefined, deviceEvents: device.sent.events, wallMs: Date.now() - started, advanceMs, replay: file,
  };
}

/** The events the page took, played again headless: equal at every checkpoint, at the end and in the hash. */
function headless(rules, played, modules) {
  const faults = replayFaults(played.replay);
  if (faults.length) return { equal: false, words: `the page's replay is not whole: ${faults.join('; ')}` };
  const check = checkFile(rules, played.replay, { modules });
  const hashEqual = check.play.hash === played.hash;
  const equal = check.equal && hashEqual && check.play.steps === played.steps;
  return {
    equal, hash: check.play.hash, checkpoints: check.checkpoints, matched: check.matched,
    words: equal ? `${check.matched} checkpoints, the end and the hash equal` : (differenceWords(check) || `the page's hash ${played.hash} against ${check.play.hash}`),
  };
}

/**
 * The page's own replay file, played again in a fresh page of the same browser and window, by the frame
 * interface (loadReplay, toTick, checkReplay). Run only when the headless play differs: it tells a file that
 * no engine can play again from a run that the browser plays again and Node does not (two engines giving
 * other last bits for one piece of arithmetic). It is a diagnosis, never a pass.
 */
async function samePageAgain(browser, baseUrl, window, played) {
  const opened = await openPage(browser, baseUrl, window, 'keyboard');
  try {
    const got = await opened.page.evaluate(async (file) => {
      await window.showcase.loadReplay(file);
      window.showcase.toTick(file.steps);
      return { check: window.showcase.checkReplay(), hash: window.showcase.stateHash() };
    }, played.replay);
    const equal = got.check.equal && got.check.whole && got.hash === played.hash;
    return { equal, matched: got.check.matched, recorded: got.check.recorded, hash: got.hash, words: equal ? `EQUAL in the browser (${got.check.matched} of ${got.check.recorded} checkpoints, the end and the hash): the browser and Node differ, not the file` : `DIFFERS in the browser too (${got.check.matched} of ${got.check.recorded} checkpoints equal, hash ${got.hash})` };
  } catch (e) {
    return { equal: false, words: `could not be played in the browser: ${String(e.message ?? e).split('\n')[0]}` };
  } finally {
    await opened.close();
  }
}

/** How the page's inputs stand against the rider's own: equal, or a device turned into events gave others. */
function againstRider(played, rider) {
  if (rider === null) return 'the page\'s own events (the rider read the page\'s state and sent them by the device)';
  const same = JSON.stringify(played.replay.inputs) === JSON.stringify(rider.inputs) && played.replay.seed === rider.seed && JSON.stringify(played.replay.start) === JSON.stringify(rider.start);
  return same ? 'the rider\'s own inputs' : 'the page\'s own events (the device gave other inputs than the rider\'s)';
}

// ----------------------------------------------------------------------------------------------------------
// The site and the rider.

/** The fake page, built with the pinned Vite into out/work/playproof/fake-site/. */
async function buildFake(rider) {
  const { build } = await import('vite');
  const outDir = at(OUT, 'fake-site');
  await build({ configFile: false, root: at('tests/capture/fake'), base: './', logLevel: 'error', build: { outDir, emptyOutDir: true, target: 'es2022' } });
  mkdirSync(join(outDir, 'replays'), { recursive: true });
  writeFileSync(join(outDir, 'replays', 'rider.json'), JSON.stringify(rider));
  return outDir;
}

/**
 * The text of the live rider's entry, bundled for the page (buildLiveRider): bots/policy.ts's decide and makeMind
 * over the rules' data, `up` the way from the entry's folder to the repo's root. The mind is made with the
 * switches every rider of bots/ rides with (bots/policy.ts, RIDES_WITH), as bots/'s own makers spread them (the
 * lead's ruling of Dec 7, 2026, 5:54 AM MT: "the makers whose rides are STORED or SHOWN take RIDES_WITH too";
 * the riders' line of 5:56 AM MT names this makeMind): the rider the page is ridden by is the rider of the
 * tables and of the stored rides. To undo: drop the spread and the import.
 * @param {string} up
 */
export function liveRiderEntry(up) {
  return `import { RIDES_WITH, decide, makeMind } from '${up}/bots/policy';
import { buildData } from '${up}/src/sim/index';
const data = buildData();
let mind = null;
// --chest-choice last (tools/playproof.mjs, CHEST_CHOICES): the last change on show is answered, not the rider's first.
let last = false;
const key = (show) => { const s = show.screen(); const c = show.clock(); return c === null ? 'none' : [s.id, s.moment, c.minute, c.handNo, c.overlay, c.paused, c.ended].join('/'); };
window.__proofRider = {
  start(o) { last = o.chestChoice === ${JSON.stringify(CHEST_CHOICES[1])}; mind = makeMind({ ...RIDES_WITH, data, seed: o.seed, score: o.score, recipes: o.recipes, modelWay: false, lord: o.lord }); },
  // Steps until the rider has something to send, or the screen, the open reward or the minute changes.
  ride(max) {
    const show = window.showcase;
    const before = key(show);
    let taken = 0;
    let inputs = [];
    while (taken < max) {
      const state = show.gameState();
      if (state === null) break;
      inputs = decide(state, mind);
      if (inputs.length) {
        // A chest's choice is pressed by its place among the choices on show.
        const overlay = state.run.overlay;
        inputs = inputs.map((i) => {
          if (!(i.type === 'prompt' && i.prompt === 'chestChoice' && overlay && overlay.kind === 'chest')) return i;
          const choice = last && i.choice !== null && overlay.choices.length > 1 ? overlay.choices[overlay.choices.length - 1] : i.choice;
          return { ...i, choice, position: choice === null ? -1 : overlay.choices.findIndex((c) => JSON.stringify(c) === JSON.stringify(choice)) };
        });
        break;
      }
      show.advanceUntil(1);
      taken += 1;
      if (key(show) !== before) break;
    }
    return { taken, inputs, screen: show.screen(), clock: show.clock() };
  },
};
`;
}

/**
 * The rider that reads the page's state as it plays: bots/policy.ts (decide, makeMind) as it stands, bundled
 * with the pinned Vite for the page and added to it by the proof (it is no part of the built site). In the
 * page it only reads Game.state() through the frame interface and says what the rider's device would send;
 * the proof sends it as real device events. A tape recorded in Node cannot do this: the keyboard's eight
 * ways and the stick's settings give other steers, and the rider must see where he really is.
 */
async function buildLiveRider(rules, level) {
  // bots/ is the riders' (agent H). Where it is not in the tree the proof says so and what brings it.
  if (!existsSync(at('bots/policy.ts'))) {
    throw new Error('--live needs bots/policy.ts (the riders\' decide and makeMind), and it is not in this tree: bring it with `git fetch origin agent/riders && git checkout origin/agent/riders -- bots`, or merge the riders\' branch');
  }
  const { build } = await import('vite');
  // A folder of this run's own (riderDir): runs side by side each bundle the rider, and none reads another's half-written file.
  const dir = at(riderDir());
  mkdirSync(dir, { recursive: true });
  const entry = join(dir, 'entry.ts');
  const up = relative(dir, at('.')).split('\\').join('/');
  writeFileSync(entry, liveRiderEntry(up));
  await build({ configFile: false, root: at('.'), logLevel: 'error', build: { outDir: dir, emptyOutDir: false, target: 'es2022', lib: { entry, formats: ['iife'], name: '__proofRiderLib', fileName: () => 'rider.js' } } });
  const bots = await rules.load('bots/index.ts');
  const read = (file) => readFileSync(at(file), 'utf8');
  const facts = {
    score: bots.readCardScore(read(bots.MODEL_FILE)).value,
    recipes: bots.readRecipes(read(bots.SYSTEMS_FILE), read(bots.BUILD_FILE), bots.weaponIdsByName(rules.data)).value,
    lord: bots.levelFactsOf(level, rules.data).lord,
  };
  return { script: join(dir, 'rider.js'), facts, guard: bots.STEP_GUARD * Math.round(bots.levelFactsOf(level, rules.data).lengthS * rules.data.stepHz) };
}

/**
 * A hand-made rider: the rules of a registry (the fake's, or the game's), steered a new way each second, a
 * card of each hand, Collect on a chest, Fall at a revive prompt, one Pause. It is no rider of bots/: it
 * gives the devices something to do where those riders do not steer yet.
 * PICK (no line of the plan; the riders of the build are bots/'s): its numbers (a new way each second, a card
 * of each hand, one Pause) are the proof's own and no number of the game; it plays only with --fake or
 * --hand-rider.
 */
function handRider(rules, modules) {
  const { sim, data } = rules;
  const start = sim.firstRideStart();
  const run = sim.createSim(start, 7, 'computer', modules ? modules() : sim.buildModules(), { data });
  const hz = data.stepHz;
  const fights = data.level(start.level).fights;
  // A bound, so a fault of the rules ends the command: twice the level's last fight and a minute, in steps.
  const bound = (fights[fights.length - 1].atS * 2 + 60) * hz;
  for (let n = 0; run.state.run.end === null; n++) {
    if (n > bound) throw new Error(`The hand-made rider came to no end in ${bound} steps.`);
    const inputs = [];
    const open = run.state.run.overlay;
    if (open !== null && open.kind === 'chest' && n % hz === 0) inputs.push({ type: 'prompt', prompt: 'chestCollect' });
    if (open !== null && open.kind === 'revive' && n % hz === 0) inputs.push({ type: 'prompt', prompt: 'revive', rise: false });
    if (n % hz === 0) {
      const turn = (n / hz) * 0.7;
      const tilt = n % (7 * hz) === 0 ? 0 : 1;
      inputs.push({ type: 'steer', x: Math.round(Math.cos(turn) * tilt * sim.STEER_GRID), y: Math.round(Math.sin(turn) * tilt * sim.STEER_GRID) });
    }
    if (open !== null && open.kind === 'hand' && run.state.run.gateTick === open.inputFrom) inputs.push({ type: 'pick', position: open.handNo % open.cards.length });
    if (n === 90 * hz) inputs.push({ type: 'pause' });
    if (n === 91 * hz) inputs.push({ type: 'resume' });
    run.step(inputs);
  }
  return run.replay();
}

function filesUnder(dir) {
  if (!existsSync(dir)) return [];
  return readdirSync(dir).sort().flatMap((n) => (statSync(join(dir, n)).isDirectory() ? filesUnder(join(dir, n)) : n.endsWith('.json') ? [join(dir, n)] : []));
}

/** The rider's replay: the one named, else the first whole replay of this data set under out/work/bots/, else under replays/. */
function findRider(rules, named) {
  const tried = [];
  const candidates = named ? [named] : [...filesUnder(at('out/work/bots')).map((f) => relative(at('.'), f)), ...committedReplays([REPLAY_DIR])];
  for (const path of candidates) {
    try {
      const { replay } = readReplay(path);
      const faults = replayFaults(replay);
      if (faults.length) throw new Error(faults.join('; '));
      rules.sim.refuseReplay(replay, rules.data);
      return { path, replay };
    } catch (e) {
      tried.push(`${path}: ${e.message}`);
      if (named) break;
    }
  }
  throw new Error(`There is no rider's replay to play (out/work/bots/**.json, replays/*.json${named ? `, --rider ${named}` : ''}).${tried.length ? `\n  ${tried.join('\n  ')}` : ''}`);
}

// ----------------------------------------------------------------------------------------------------------

/** Closes a page and notes what it did wrong: an outside address asked for, a fault of the page. */
/**
 * One real-frames leg (REAL_FRAMES): the page by its plain address, moved by its own frames; Ride pressed by
 * the device; nothing sent for the span but a Resume where a measured stall paused the ride. It reads the
 * page (the recorder's frames, the screen, the rules' inputs); what it sends is the device's alone.
 */
async function realFrames(browser, baseUrl, window, input, rules, dir, { holder = {}, throttle = null, tag = '', software = false } = {}) {
  const started = Date.now();
  const stallMs = (await rules.load('src/data/index.ts')).frameStallPauseS() * 1000;
  const hz = rules.data.stepHz;
  const pair = `${window.name}-${input}`;
  // The device's own window (frameWindow): its points and its scale, so the page lays the window a player has.
  const opened = frameWindow(window);
  const leg = { pair, window: window.name, input, opened, spanS: REAL_FRAMES.spanS, stallMs, hz, software, ...(throttle === null ? {} : { throttle }) };
  const context = await browser.newContext({
    ...opened, hasTouch: frameTouch(window, input),
    colorScheme: 'dark', reducedMotion: 'no-preference',
  });
  const outside = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  await context.addInitScript(framesScript());
  const page = await context.newPage();
  const pageFaults = [];
  page.on('pageerror', (e) => pageFaults.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') pageFaults.push(m.text()); });
  let closed = false;
  // Closed once: a leg stopped at its time (withinTime) is closed from outside through `holder`.
  const close = async () => { if (!closed) { closed = true; await context.close(); } };
  holder.close = close;
  const others = [];
  try {
    const until = async (test, given) => {
      for (let left = REAL_FRAMES.patienceS * 1000; left > 0; left -= REAL_FRAMES.lookMs) {
        if (await page.evaluate(test, given).catch(() => false)) return true;
        await page.waitForTimeout(REAL_FRAMES.lookMs);
      }
      return false;
    };
    // The plain address: no word of the capture in it, so the page takes its own clock and its own window.
    await page.goto(baseUrl, { waitUntil: 'load' });
    const route = SEAM.routes.first;
    const ride = SEAM.lead({ id: route.screen, moment: route.moment });
    if (!(await until(([id, control]) => window.showcase !== undefined && typeof window.showcase.screen === 'function' && window.showcase.screen().id === id && window.showcase.controls().some((c) => c.id === control && c.enabled), [route.screen, ride]))) {
      throw new Error(`the plain address did not come to the screen ${route.screen} with the control ${ride} in ${REAL_FRAMES.patienceS} s`);
    }
    // The page takes a key or a finger from when it is ready (its listeners are laid then), not from its first picture.
    await page.evaluate(() => window.showcase.ready);
    leg.drive = await page.evaluate(() => window.showcase.info().drive ?? null);
    if (leg.drive !== 'clock') throw new Error(`the plain address is driven by "${leg.drive}", not by the page's own clock`);
    // What the page laid (row O3484): read, said in the leg's line and its record, and the leg stops here on another family than the window's own.
    leg.laid = await laidOf(page);
    const lay = frameLaid(window, input, leg.laid);
    leg.lay = lay.text;
    if (!lay.ok) throw new Error(lay.fault);
    const cdp = await context.newCDPSession(page);
    // --throttle RATE: the browser's own CPU throttle (the page's thread RATE times slower), from before the Ride is pressed.
    if (throttle !== null) await cdp.send('Emulation.setCPUThrottlingRate', { rate: throttle });
    const picture = () => page.evaluate(() => new Promise((done) => requestAnimationFrame(() => requestAnimationFrame(() => done(null)))));
    const device = driver(input, { page, cdp }, rules.sim.STEER_GRID, await stickRules(rules), picture);
    const look = async () => ({ screen: await call(page, 'screen'), controls: await call(page, 'controls') });
    const title = await look();
    await device.press(needControl(title.controls, ride, 'the Ride of the Title'), title.controls, title.screen, look);
    const runIds = [...SEAM.screens.run, SEAM.screens.pause];
    if (!(await until((ids) => window.__proofFrames.frames.some((f) => ids.includes(f[2])), runIds))) throw new Error(`no ride began in ${REAL_FRAMES.patienceS} s after the Ride was pressed by the ${input} (the screen is ${(await call(page, 'screen')).id})`);
    // From here on nothing is sent: the leg looks, and reads.
    const read = () => page.evaluate((ids) => {
      const all = window.__proofFrames.frames;
      const frames = all.slice(all.findIndex((f) => ids.includes(f[2])));
      return { frames, nowMs: performance.now() - frames[0][0] };
    }, runIds);
    const rulesOf = { pauseId: SEAM.screens.pause, stallMs, hz, software };
    // A Pause the plan's rule laid after a measured stall: on, as a player would, by the device; and again
    // where the Pause still stands a while after the press (a stall in the very step of the Resume lays it anew).
    let presses = 0;
    let pressesHere = 0;
    let pressedAt = null;
    let last = await read();
    for (; last.nowMs < REAL_FRAMES.spanS * 1000; last = await read()) {
      if (framePauses(last.frames, rulesOf).some((p) => p.cause !== 'stall')) break;
      if (last.frames[last.frames.length - 1][2] !== SEAM.screens.pause) { pressedAt = null; pressesHere = 0; }
      else if (pressedAt === null || last.nowMs - pressedAt >= REAL_FRAMES.againS * 1000) {
        // The Pause screen gives its controls from its first picture on: a finger waits for them.
        const controls = await call(page, 'controls');
        if (input !== 'touch' || SEAM.controls.resume(controls) !== null) {
          await device.resume(controls);
          presses += 1; pressesHere += 1; pressedAt = last.nowMs;
        }
      }
      await page.waitForTimeout(REAL_FRAMES.lookMs);
    }
    // Stuck: the span ended in a Pause that Resume was pressed on more than once and never left.
    const stuck = last.frames[last.frames.length - 1][2] === SEAM.screens.pause && pressesHere > 1;
    const replay = await call(page, 'gameReplay');
    const clock = await call(page, 'clock');
    const gaps = last.frames.slice(1).map((f) => f[1]);
    Object.assign(leg, {
      frames: last.frames.length, rodeMs: last.nowMs, steps: clock?.step ?? replay?.steps ?? 0, longestMs: Math.max(0, ...gaps), overStall: gaps.filter((g) => g > stallMs).length,
      pausedMs: last.frames.slice(1).filter((f) => f[2] === SEAM.screens.pause).reduce((sum, f) => sum + f[1], 0), resumes: presses, screenAtEnd: (await call(page, 'screen')).id,
      pauses: framePauses(last.frames, rulesOf), inputs: (replay?.inputs ?? []).map((i) => ({ tick: i.tick, type: i.input?.type ?? i.type })), stuck,
    });
    mkdirSync(at(dir), { recursive: true });
    leg.still = `${dir}/${pair}${tag}.png`;
    await page.screenshot({ path: at(leg.still) });
    writeJson(`${dir}/${pair}${tag}-frames.json`, { pair, stallMs, hz, frames: last.frames, inputs: leg.inputs });
  } catch (e) {
    if (closed) throw e;
    others.push(String(e.message ?? e).split('\n')[0]);
  } finally {
    await close();
  }
  if (outside.length) others.push(`the page asked for ${outside.length} outside address(es): ${outside.slice(0, 3).join(', ')}`);
  others.push(...pageFaults.slice(0, 5));
  const verdict = framesVerdict({ pauses: leg.pauses ?? [], inputs: leg.inputs ?? [], steps: leg.steps ?? 0, hz, stallMs, stuck: leg.stuck === true, others, software });
  return { ...leg, ...verdict, wallMs: Date.now() - started };
}

async function closePage(opened, result) {
  if (opened.outside.length) { result.pass = false; result.faults.push(`the page asked for ${opened.outside.length} outside address(es): ${opened.outside.slice(0, 3).join(', ')}`); }
  if (opened.faults.length) { result.pass = false; result.faults.push(...opened.faults.slice(0, 5)); }
  await opened.close();
}

/** MEASURE: how long advance() takes for a minute of ticks with no picture, and with a picture every N ticks. */
async function measure(browser, baseUrl, window, tape, hz, everies) {
  const opened = await openPage(browser, baseUrl, window, 'keyboard');
  try {
    const device = driver('keyboard', opened, 1, null);
    const run = async (every) => {
      // A fresh run each time: the first-launch route's one press, by the keyboard.
      await opened.page.reload({ waitUntil: 'load' });
      await opened.page.evaluate(() => window.showcase.ready);
      const screen = await call(opened.page, 'openScreen', SEAM.routes.first.screen, SEAM.routes.first.moment);
      await call(opened.page, 'renderGame');
      const controls = await call(opened.page, 'controls');
      await device.press(needControl(controls, SEAM.lead(screen), 'Ride'), controls, screen);
      if ((await call(opened.page, 'clock')) === null) await call(opened.page, 'advance', 1);
      if ((await call(opened.page, 'clock')) === null) throw new Error('The measure could not start a run from the Title of a first launch.');
      return opened.page.evaluate(async ([steps, n]) => {
        const t = performance.now();
        let pictures = 0;
        if (n === 0) window.showcase.advance(steps);
        else for (let done = 0; done < steps; done += n) { window.showcase.advance(Math.min(n, steps - done)); await window.showcase.renderGame(); pictures += 1; }
        return { ms: performance.now() - t, pictures, step: window.showcase.clock()?.step ?? null };
      }, [60 * hz, every]);
    };
    const out = [];
    for (const every of [0, ...everies]) out.push({ every, ...(await run(every)) });
    return out;
  } finally {
    await opened.close();
  }
}

/**
 * The ride of each land: its code in the data and the level ridden, the land's first unless `levels` names
 * another of that land. Throws on a land or a level the data does not hold.
 * @param {{ lands: { code: string, number: number, levels: { level: number }[] }[] }} levelsFile src/data/levels.json
 * @param {(ref: { land: number, level: number }) => string} levelId the contract's
 * @param {string[] | null} [only] land codes; null for every land
 * @param {string[]} [levels] level ids that stand in for their land's first
 */
export function landRides(levelsFile, levelId, only = null, levels = []) {
  const all = levelsFile.lands.map((land) => ({ land: String(land.code), ids: land.levels.map((l) => levelId({ land: land.number, level: l.level })) }));
  const unknown = (only ?? []).filter((code) => !all.some((l) => l.land === code));
  if (unknown.length) throw new Error(`The data holds no land "${unknown.join('", "')}". Its lands are: ${all.map((l) => l.land).join(', ')}.`);
  const stray = levels.filter((id) => !all.some((l) => l.ids.includes(id)));
  if (stray.length) throw new Error(`The data holds no level "${stray.join('", "')}".`);
  return all.filter((l) => only === null || only.includes(l.land)).map((l) => {
    const level = levels.find((id) => l.ids.includes(id)) ?? l.ids[0];
    if (level === undefined) throw new Error(`The land ${l.land} holds no level in the data.`);
    return { land: l.land, level };
  });
}

/**
 * One land's line of the record, from the ride recorded headless and what the page gave when it played the
 * ride from its file to its last step. Passed: the page stands at the ride's end in the same state (its
 * checkpoints met, or the rules played headless under the page's build name to the same hash), with a
 * Results screen up and no fault.
 * @param {{ land: string, level: string }} ride
 * @param {object | null} replay the ride's replay file; null when the rules could not ride the level
 * @param {object | null} played writeWindow's record of the still at the last step
 * @param {string | null} fault why there is no ride
 * @param {string[]} [results] the screens that are a run's Results
 */
export function landLine(ride, replay, played, fault, results = SEAM.screens.results) {
  if (replay === null) return { land: ride.land, level: ride.level, end: null, passed: false, fault: fault ?? 'no ride' };
  const end = replay.end?.route ?? null;
  const base = { land: ride.land, level: ride.level, end, steps: replay.steps, ...(keptAlive(replay) ? { keptAlive: true } : {}) };
  if (played === null || played.fault) return { ...base, passed: false, fault: played?.fault ?? fault ?? 'the page played nothing' };
  const faults = [];
  const pageEnd = played.run?.end?.route ?? null;
  if (end === null) faults.push('the ride has no end');
  if (played.run?.step !== replay.steps) faults.push(`the page stands at step ${played.run?.step}, not the ride's last, ${replay.steps}`);
  if (pageEnd !== end) faults.push(`the page's run ends in ${pageEnd ?? 'nothing'}, the ride in ${end ?? 'nothing'}`);
  if (!results.includes(played.screen?.id)) faults.push(`the screen ${played.screen?.id ?? 'none'} stands at the end, no Results (${results.join(', ')})`);
  return {
    ...base, passed: faults.length === 0, hash: played.run?.hash ?? null, stateEqual: played.stateEqual ?? null, checkpointsMet: played.checkpointsMet ?? null,
    screen: played.screen ? `${played.screen.id}${played.screen.moment ? `/${played.screen.moment}` : ''}` : null, still: played.file, stillSha256: played.sha256, replay: played.replay, seconds: played.seconds,
    ...(faults.length ? { fault: faults.join('; ') } : {}),
  };
}

/**
 * --lands: one whole ride in each land of the data on the built site, and the record the gate's LANDS reads.
 * PICK (the lead's ruling of Dec 3, 2026, 12:27 AM MT, (2)(b), "one whole ride a land from the save that opens
 * everything", names no level, rider, seed or window, and no save reaches a run's start in the app yet,
 * src/app/core.ts, newSaveStart): the land's first level; the start of the riders' all-upgrades rider
 * (bots/riders.ts: every permanent rank and the Revive), which stands in for that save and is given to the
 * page by its startRun, past the menus; the config's seed; the first window of the proof. The ride is the
 * rider's, recorded headless; the page then plays it from its file, every step by its own rules, to the last,
 * and must stand there in the same state with a Results screen up. A ride that ends in a death is a whole
 * ride (the gate's own reading: an end and `passed`).
 */
async function lands(a) {
  const cfg = readJson('config/showcase.json');
  const only = typeof a.lands === 'string' ? a.lands.split(',').map((x) => x.trim()).filter(Boolean) : null;
  const rules = await openRules();
  let server = null;
  let browser = null;
  try {
    const rides = landRides(readJson(LANDS_FILE), rules.sim.levelId, only, typeof a.levels === 'string' ? a.levels.split(',').map((x) => x.trim()).filter(Boolean) : []);
    const [window] = windowsAsked([typeof a.window === 'string' ? a.window : WINDOWS[0]], cfg);
    const bots = await rules.load('bots/index.ts');
    const rider = typeof a.rider === 'string' ? a.rider : bots.RIDER_NAMES[bots.RIDER_NAMES.length - 1];
    const seed = a.seed === undefined ? cfg.seed : Number(a.seed);
    if (!Number.isInteger(seed)) throw new Error('--seed takes a whole number.');
    const start = await windowStart(rules, cfg, window.name);
    const kept = Boolean(a['kept-alive']);
    const place = landsPlace(kept);
    const io = { read: (file) => readFileSync(at(file), 'utf8') };
    const buildCommit = git('rev-parse', '--short', 'HEAD') ?? '';
    ensureBuilt();
    const site = at('dist');
    const distBefore = distSum(site);
    const started = Date.now();
    mkdirSync(at(place.out), { recursive: true });
    console.log(`playproof: LANDS  ${rides.length} land${rides.length === 1 ? '' : 's'} on data ${rules.data.hash.slice(0, 12)}: rider ${rider}, seed ${seed}, window ${window.name} (cap row ${start.capRow})${kept ? '; the knight kept alive (a test\'s switch, RunStart.keptAlive): no ride for the gate' : ''}`);
    // The rides, headless: a level the rules cannot ride yet is a land not passed, with the rules' own words.
    const ridden = [];
    for (const ride of rides) {
      const path = `${place.out}/${ride.land}.json`;
      try {
        const replay = await recordRide(rules, io, { level: ride.level, rider, seed, start, buildCommit, keptAlive: kept });
        writeFileSync(at(path), `${JSON.stringify(replay)}\n`);
        ridden.push({ ride, replay, path, fault: null });
      } catch (e) {
        ridden.push({ ride, replay: null, path: null, fault: String(e.message ?? e).split('\n')[0] });
      }
    }
    const jobs = ridden.filter((r) => r.replay !== null).map((r) => ({
      entry: { name: r.ride.land, kind: 'still', view: { tick: r.replay.steps, clock: 'step', window: window.name } }, replay: { path: r.path, replay: r.replay }, file: `${r.ride.land}.png`,
    }));
    let played = [];
    if (jobs.length) {
      server = await serveDist(site);
      const launched = await launch({ gpu: Boolean(a.gpu) });
      browser = launched.browser;
      played = await writeWindow(browser, server.url, window, jobs, rules.data.stepHz, rules.data.stepHz, place.out, false, headlessHashes(rules));
    }
    const moved = !sameDist(distBefore, distSum(site));
    const lines = ridden.map((r) => {
      const line = landLine(r.ride, r.replay, played.find((p) => p.name === r.ride.land) ?? null, r.fault);
      if (moved) { line.passed = false; line.fault = [line.fault, 'dist/ moved while the proof ran'].filter(Boolean).join('; '); }
      return line;
    });
    for (const l of lines) console.log(`playproof: LAND ${l.passed ? 'PASS' : 'FAIL'}  ${l.land} ${l.level}: ${l.end === null ? 'no end' : `ends in ${l.end} at step ${l.steps}`}${l.keptAlive ? ' (kept alive)' : ''}${l.screen ? `, the screen ${l.screen}` : ''}${l.stateEqual ? `, the page's state equal by ${l.stateEqual}` : ''}${l.fault ? `; ${l.fault}` : ''}`);
    const head = { commit: git('rev-parse', 'HEAD'), tree: git('rev-parse', 'HEAD^{tree}'), dirty: (git('status', '--porcelain', '--untracked-files=no') ?? '').length > 0, dist: { files: distBefore.files, bytes: distBefore.bytes, sha256: distBefore.sha256 } };
    let old = null;
    try { old = existsSync(at(place.record)) ? readJson(place.record) : null; } catch { old = null; }
    const same = old !== null && old.commit === head.commit && old.tree === head.tree && sameDist(old.dist, head.dist) && Array.isArray(old.lands) && old.rider === rider && old.seed === seed && old.window === window.name && (old.keptAlive === true) === kept;
    const every = landRides(readJson(LANDS_FILE), rules.sim.levelId).map((r) => r.land);
    const merged = [...(same ? old.lands.filter((l) => !lines.some((n) => n.land === l.land)) : []), ...lines].sort((x, y) => every.indexOf(x.land) - every.indexOf(y.land));
    const missing = every.filter((land) => !merged.some((l) => l.land === land));
    const notPassed = merged.filter((l) => !l.passed).map((l) => l.land);
    const pass = !moved && missing.length === 0 && notPassed.length === 0;
    writeJson(place.record, record({
      ...head, pass, missing, notPassed, distMovedDuringTheProof: moved, made: mt(), rider, seed, window: window.name, ...(kept ? { keptAlive: true } : {}), dataHash: rules.data.hash,
      start: `the all-upgrades rider's start on the land's level (bots/riders.ts), given by startRun: a stand-in for the save that opens everything, which reaches no run's start in the app yet`,
      wallMs: (same ? old.wallMs ?? 0 : 0) + (Date.now() - started), lands: merged,
    }));
    console.log(`playproof: LANDS ${pass ? 'PASS' : 'FAIL'}  ${merged.length - notPassed.length} of ${every.length} lands ridden whole${missing.length ? `; not ridden: ${missing.join(', ')}` : ''}${notPassed.length ? `; not passed: ${notPassed.join(', ')}` : ''}${moved ? '; dist/ MOVED while the proof ran' : ''}; record: ${place.record}`);
    return pass ? 0 : 1;
  } finally {
    if (browser) await browser.close();
    if (server) await server.close();
    await rules.close();
  }
}

/**
 * The gate's line of a record: its word, the pairs passed of the pairs owed, and what the record says of the rest.
 * @param {Record<string, any>} rec the record as written (--gate N)
 * @param {string} file the record's place
 * @param {number} ms this run's own time
 */
export function gateLine(rec, file, ms) {
  const word = rec.notGreen ? 'NOT GREEN' : rec.pass ? 'PASS' : 'FAIL';
  return `playproof: GATE ${rec.phase} ${word}  ${rec.pairs.length - rec.notPassed.length} of ${gatePairs().length} pairs passed${framesOfGate(rec.pairs)}` +
    `${rec.pastTime.length ? `; past its time: ${rec.pastTime.join('; ')}; run: ${rec.command}` : ''}${rec.missing.length ? `; not played: ${rec.missing.join(', ')}` : ''}` +
    `${rec.notPassed.length ? `; not passed: ${rec.notPassed.join(', ')}` : ''}${rec.distMovedDuringTheProof ? '; dist/ MOVED while the proof ran' : ''}` +
    `; commit ${String(rec.commit).slice(0, 8)}${rec.dirty ? ` with ${rec.dirtyPaths} uncommitted path(s)` : ''}, dist ${rec.dist.files} files, sum ${rec.dist.sha256.slice(0, 16)}` +
    `; this run ${Math.round(ms / 1000)} s, the record ${Math.round(rec.wallMs / 1000)} s; record: ${file}`;
}

/** The options a run side by side gives on to each window's run as they stand; the rest are its own. */
const SIDE_OWN = ['_', 'side-by-side', 'windows', 'json'];

/**
 * The command of one window's run of a gate side by side: this command again with `--windows <window>`, a
 * record of the run's lines of its own (--json), and every other option as it was given.
 * @param {Record<string, unknown>} a the options of the run side by side
 * @param {string} window
 * @returns {string[]}
 */
export function sideArgs(a, window) {
  const given = Object.entries(a).filter(([key]) => !SIDE_OWN.includes(key)).flatMap(([key, value]) => (value === true ? [`--${key}`] : [`--${key}`, String(value)]));
  return [...given, '--windows', window, '--json', `${OUT}/playproof-${window}.json`];
}

/**
 * --gate N --side-by-side: the gate's windows each in a run of its own, begun together, every run laying its
 * pairs into the one record (withHold); the gate's line is said once, of the record all of them made. What a
 * ride is does not change: the same pairs, routes, seeds and devices as one after another, each window in a
 * browser of its own. The record's time is the clock's (gateTime), so the whole's limit is on what the clock took.
 */
async function sideBySide(a) {
  if (a.gate === undefined) throw new Error('--side-by-side goes with --gate N: it rides the gate\'s windows, each in a run of its own.');
  const gate = String(a.gate);
  if (!GATE_PHASES.includes(gate)) throw new Error(`--gate takes a phase of ${GATE_PHASES.join(', ')}, not "${a.gate}".`);
  const names = typeof a.windows === 'string' ? a.windows.split(',') : WINDOWS;
  const inputs = typeof a.inputs === 'string' ? a.inputs.split(',') : INPUTS;
  windowSpecs(names);
  const asked = typeof a.pairs === 'string' ? a.pairs.split(',') : null;
  const riding = names.flatMap((w) => inputs.map((i) => `${w}-${i}`)).filter((n) => asked === null || asked.includes(n));
  const windows = names.filter((w) => riding.some((n) => n.startsWith(`${w}-`)));
  if (windows.length === 0) throw new Error('--side-by-side: no pair of the gate is asked.');
  // Built once, before the runs: a window's run then finds the site as it stands and builds nothing.
  ensureBuilt();
  const file = gateRecord(gate);
  // A run that rides every pair the record held begins it anew (gateRuns): the record is removed here, since
  // each window's run by itself keeps the pairs of the others.
  withHold(at(file), () => {
    let old = null;
    try { old = existsSync(at(file)) ? readJson(file) : null; } catch { old = null; }
    if (old === null || !Array.isArray(old.pairs) || !old.pairs.some((p) => !riding.includes(p.pair))) rmSync(at(file), { force: true });
  });
  const started = Date.now();
  console.log(`playproof: SIDE BY SIDE: ${windows.length} windows (${windows.join(', ')}), each in a run of its own, ${riding.length} pairs; one record: ${file}`);
  const said = new Set();
  const say = (line) => {
    // The gate's line is said once, below, of the whole record; a line every run says alike (the browser, the rider) once.
    if (line === '' || line.startsWith('playproof: GATE ') || said.has(line)) return;
    said.add(line);
    console.log(line);
  };
  const ends = await Promise.all(windows.map((window) => new Promise((done) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), ...sideArgs(a, window)], { cwd: at('.'), stdio: ['ignore', 'pipe', 'pipe'] });
    for (const stream of [child.stdout, child.stderr]) {
      let rest = '';
      stream.setEncoding('utf8');
      stream.on('data', (text) => { const lines = (rest + text).split('\n'); rest = lines.pop(); for (const line of lines) say(line); });
      stream.on('end', () => say(rest));
    }
    child.on('error', (e) => { say(`playproof: the run of ${window} did not start: ${e.message}`); done({ window, code: null }); });
    child.on('close', (code) => done({ window, code }));
  })));
  let rec = null;
  try { rec = existsSync(at(file)) ? readJson(file) : null; } catch { rec = null; }
  if (rec === null || !Array.isArray(rec.pairs)) {
    console.log(`playproof: GATE ${gate} FAIL  no record was written by the runs side by side (${ends.map((e) => `${e.window}: exit ${e.code}`).join(', ')}); record: ${file}`);
    return 1;
  }
  console.log(gateLine(rec, file, Date.now() - started));
  return rec.pass ? 0 : 1;
}

/**
 * The words of the command (its head, above), each with what stands after it: a value, nothing, or either
 * (`--frames [N]`, `--lands [LA1,LA5]`). A word that is not here is refused before a rule is opened, a site
 * served or a file written: a mistyped `--side-by-side` or `--kept-alive` would else ride another proof.
 */
export const WORDS = {
  fake: 'alone', windows: 'value', inputs: 'value', rider: 'value', 'hand-rider': 'alone', 'first-launch': 'value', live: 'alone',
  level: 'value', seeds: 'value', seed: 'value', gate: 'value', 'side-by-side': 'alone', routes: 'value', lands: 'either',
  levels: 'value', window: 'value', 'kept-alive': 'alone', pairs: 'value', frames: 'either', throttle: 'value', site: 'value',
  'text-change': 'value', 'chest-choice': 'value', options: 'value', measure: 'alone', every: 'value', json: 'value', gpu: 'alone',
};

/** The command. @param {{ _?: string[], [word: string]: unknown }} [a] the words of the command line (tools/lib.mjs, args) */
export async function main(a = args()) {
  // The word --chest-choice, judged here and not after the next line: the lines of other seats stand after it
  // (row O2013's refusal of the data on disk), and two seats' lines in one place knot at every join. It reads
  // the command's words alone; a word the command does not know is refused by the next line as before.
  // PICK (rows O3074 and O3119 name the word and not its place among the refusals of the command): given both
  // a word the command does not know and a misuse of --chest-choice, the misuse is said first. Easy to undo:
  // the line moved back under the next.
  const chestChoice = chestChoiceOf(a);
  knownWords(a, WORDS, { tool: 'node tools/playproof.mjs', head: 'tools/playproof.mjs' });
  // Then, before a ride is played, drawn or stored: the data on disk is the data set the MANIFEST names, or
  // the command ends here with NOT JUDGED (row O2013; tools/lib/judged-data.mjs).
  refuseDataOnDisk();
  if (a.lands !== undefined) return lands(a);
  if (a['side-by-side'] !== undefined) return sideBySide(a);
  const fake = Boolean(a.fake);
  const windows = windowSpecs(typeof a.windows === 'string' ? a.windows.split(',') : WINDOWS);
  const inputs = typeof a.inputs === 'string' ? a.inputs.split(',') : INPUTS;
  for (const i of inputs) if (!INPUTS.includes(i)) throw new Error(`There is no input "${i}". The inputs are: ${INPUTS.join(', ')}.`);
  const out = typeof a.json === 'string' ? a.json : `${OUT}/playproof.json`;
  const rules = await openRules();
  let server = null;
  let browser = null;
  let failed = 0;
  const lines = [];
  try {
    const modules = fake ? (await rules.load('tests/capture/fake/modules.ts')).buildModules : null;
    // --gate N: the pairs of that phase by the state-reading rider on the built site, and the record the gate reads.
    const gate = a.gate === undefined ? null : String(a.gate);
    if (gate !== null) {
      if (!GATE_PHASES.includes(gate)) throw new Error(`--gate takes a phase of ${GATE_PHASES.join(', ')}, not "${a.gate}".`);
      if (fake || a.rider !== undefined || a['hand-rider'] || a.measure || a.options !== undefined || a['text-change'] !== undefined) throw new Error('--gate plays the built site by the state-reading rider, as it stands: no --fake, --rider, --hand-rider, --measure, --options or --text-change with it.');
      a.live = true;
      // PICK (kit/08-BUILD-ORDER.md l.84 to l.92 names the level; no id is typed here): the level of the
      // first ride, and the model's seeds from its first, tried in turn until one clears (--level, --seeds say otherwise).
      if (typeof a.level !== 'string') a.level = rules.sim.firstRideStart(rules.data).level;
      if (typeof a.seeds !== 'string' && a.seed === undefined) {
        const bots = await rules.load('bots/index.ts');
        const model = bots.readModelSeeds(readFileSync(at(bots.MODEL_FILE), 'utf8')).value;
        a.seeds = Array.from({ length: model.seeds }, (_, i) => model.from + i).join(',');
      }
    }
    const byHand = (fake && typeof a.rider !== 'string') || Boolean(a['hand-rider']);
    // The state-reading rider needs no rider's file: the level and the seeds are named (--live --level ID --seeds a,b).
    // --frames alone sends nothing after the Ride: it needs no rider at all, of a file or alive.
    const framesAlone = Boolean(a.frames) && gate === null;
    const noTape = framesAlone || (Boolean(a.live) && !byHand && typeof a.rider !== 'string');
    if (noTape && !framesAlone && (typeof a.level !== 'string' || (typeof a.seeds !== 'string' && a.seed === undefined))) throw new Error('--live with no --rider FILE needs --level ID and --seeds a,b,c (or --seed N).');
    const rider = noTape ? { path: null, replay: null } : byHand
      ? { path: `a HAND-MADE rider (tools/playproof.mjs, handRider) on ${fake ? 'the fake\'s modules' : 'the game\'s registry'}, no rider of bots/`, replay: handRider(rules, modules) }
      : findRider(rules, typeof a.rider === 'string' ? a.rider : null);
    const tape = framesAlone ? { seed: null, level: null, steps: 0, timed: [], picks: [], collects: 0, notTurned: {} } : noTape ? { seed: Number(typeof a.seeds === 'string' ? a.seeds.split(',')[0] : a.seed), level: rules.data.level(a.level) && a.level, steps: 0, timed: [], picks: [], collects: 0, notTurned: {} } : tapeOf(rider.replay);
    // --seed N: another seed for the runs the routes start (the riders' seeds are the model's, from 0).
    if (a.seed !== undefined) tape.seed = Number(a.seed);
    const live = a.live ? await buildLiveRider(rules, tape.level) : null;
    if (chestChoice !== undefined && live) {
      live.chestChoice = chestChoice;
      if (chestChoice !== CHEST_CHOICES[0]) console.log(`playproof: CHEST CHOICE ${chestChoice}: on a chest's choice of more changes than one the rider answers the last change on show, not his own first (bots/policy.ts, answerChest); the proof presses its card`);
    }
    if (a['text-change'] !== undefined) {
      if (!live) throw new Error('--text-change goes with --live.');
      live.textChange = Number(a['text-change']);
      console.log(`playproof: TEXT SIZE set to ${live.textChange} once inside each run, at its first new minute (the interface's setTextSize): the app sends the input 'view' with the strip's height`);
    }
    if (typeof a.options === 'string') {
      if (!live) throw new Error('--options goes with --live.');
      if (typeof rules.sim.optionOn !== 'function') throw new Error('--options: the contract of this tree has no optionOn (CONTRACT OPTIONS is not in it).');
      // PICK (the lead's order of Dec 2, 8:51 PM MT, for the options' runs names no value): Reduce motion on; Quick Chests the other of what stands with no
      // option given (the data's default, read by optionOn).
      live.options = {};
      for (const name of a.options.split(',')) {
        if (!rules.sim.OPTION_NAMES.includes(name)) throw new Error(`--options: no option ${name}; the contract names ${rules.sim.OPTION_NAMES.join(', ')}.`);
        live.options[name] = name === 'quickChests' ? !rules.sim.optionOn({ options: {} }, rules.data, name) : true;
      }
      console.log(`playproof: OPTIONS given as the input 'options' through the interface's queueInputs, not by the Settings screen: ${JSON.stringify(live.options)} (Reduce motion from the first step; Quick Chests after the first chest collected)`);
    }
    const hz = rules.data.stepHz;
    let site;
    // --site DIR (framesSite): the legs alone on a built site of another folder; nothing is built then.
    const otherSite = framesSite(a, gate);
    if (fake) site = await buildFake(rider.replay);
    else if (otherSite !== null) site = otherSite;
    else { ensureBuilt(); site = at('dist'); }
    const distBefore = gate !== null ? distSum(site) : null;
    const started = Date.now();
    server = await serveDist(site);
    const launched = await launch({ gpu: Boolean(a.gpu) });
    browser = launched.browser;
    console.log(`playproof: ${siteSaid(fake, otherSite)}; browser ${launched.version}, drawing by ${launched.drawing}`);
    if (framesAlone) console.log('playproof: no rider: the real-frames legs alone, nothing sent after the Ride');
    else if (noTape) console.log(`playproof: no rider's file: level ${tape.level}, seeds ${a.seeds ?? a.seed}`);
    else console.log(`playproof: rider ${rider.path}: seed ${tape.seed}, level ${tape.level}, ${tape.steps} steps, ${tape.timed.length} timed actions, ${tape.picks.length} picks, ${tape.collects} collects${Object.keys(tape.notTurned).length ? `; NOT TURNED into device actions: ${JSON.stringify(tape.notTurned)}` : ''}`);

    if (live) console.log(`playproof: LIVE rider: bots/policy.ts (decide) reads the page's state before each step and its inputs go out as device events; a rider's file, when one is named, gives only the level and the first seed; a route counts as a whole level only when it ends at Clear`);
    if (a.measure) {
      const everies = typeof a.every === 'string' ? a.every.split(',').map(Number) : [hz, hz / 2, hz / 10].map(Math.round);
      const measured = [];
      for (const window of windows) {
        const rows = await measure(browser, server.url, window, tape, hz, everies);
        measured.push({ window: window.name, rows });
        for (const r of rows) {
          console.log(`playproof: MEASURED ${window.name} ${window.width}x${window.height}: a minute of ticks (${60 * hz} steps, the run at step ${r.step} after) ${r.every === 0 ? 'with no picture' : `with a picture every ${r.every} ticks (${r.pictures} pictures)`}: ${Math.round(r.ms)} ms${r.every === 0 ? '' : `, ${(Math.round((r.ms / r.pictures) * 10) / 10)} ms a picture and its ticks`}`);
        }
      }
      writeJson(`${OUT}/measure.json`, record({ made: mt(), fake, browser: launched.version, drawing: launched.drawing, measured }));
      return 0;
    }

    // The real-frames leg (REAL_FRAMES): in its pair's pass on a tree that holds the screens' cure; a named step before it.
    const joins = existsSync(at(REAL_FRAMES.cure));
    const framesDir = `${OUT}/frames`;
    if (a.frames && gate === null) {
      // --frames N: each leg N times, for the counts of a card (one where no count is given).
      const times = Number.isInteger(Number(a.frames)) && Number(a.frames) > 0 && a.frames !== true ? Number(a.frames) : 1;
      // --throttle RATE: the legs under the browser's CPU throttle, for a card slower than this one (never under --gate).
      const throttle = a.throttle === undefined ? null : Number(a.throttle);
      if (throttle !== null && !(throttle >= 1)) throw new Error(`--throttle takes a rate of 1 or more, not "${a.throttle}".`);
      const legs = [];
      // The leg's two pairs, or each pair --pairs names (framePairs): a name that is no pair is refused, not passed over.
      const riding = framePairs(typeof a.pairs === 'string' ? a.pairs : null);
      for (const window of windows) {
        for (const input of inputs) {
          const name = `${window.name}-${input}`;
          if (!riding.includes(name)) continue;
          for (let time = 0; time < times; time++) {
            const leg = await realFrames(browser, server.url, window, input, rules, framesDir, { throttle, software: !a.gpu, tag: times > 1 ? `-${time + 1}` : '' });
            legs.push(leg);
            console.log(framesLine(leg, joins));
          }
        }
      }
      writeJson(`${OUT}/frames.json`, record({ made: mt(), browser: launched.version, drawing: launched.drawing, cure: REAL_FRAMES.cure, joins, spanS: REAL_FRAMES.spanS, firstSecond: a.gpu ? FIRST_SECOND.judged : FIRST_SECOND.notJudged, ...(otherSite === null ? {} : { site: otherSite }), legs }));
      const red = legs.filter((l) => l.red);
      console.log(`playproof: FRAMES ${red.length === 0 ? framesGreen(!a.gpu) : joins ? 'RED' : red.every((l) => l.known) ? 'red, the known pause' : 'red'}  ${legs.length - red.length} of ${legs.length} leg(s) green${joins ? '' : `; this tree does not hold the cure (${REAL_FRAMES.cure}): a named step, and no gate is failed by it`}${otherSite === null ? '' : `; THE PAGE RIDDEN IS THE BUILT SITE OF ${otherSite}, not this tree's own build`}`);
      return red.length && joins ? 1 : 0;
    }
    const results = [];
    let saidStandIns = null;
    // The gate's time (GATE_TIME): the record of the same commit, tree and site is read before the rides, so the
    // whole's limit counts the time it already holds.
    const limits = gateLimits();
    const pairNames = windows.flatMap((w) => inputs.map((i) => `${w.name}-${i}`)).filter((n) => typeof a.pairs !== 'string' || a.pairs.split(',').includes(n));
    const built = gate !== null ? { commit: git('rev-parse', 'HEAD'), tree: git('rev-parse', 'HEAD^{tree}'), dist: { files: distBefore.files, bytes: distBefore.bytes, sha256: distBefore.sha256 } } : null;
    // PICK (the lead's ruling of the gate, Dec 2, 9:34 PM MT, names one record of nine pairs and not how it is filled): a run of some pairs (--pairs)
    // is laid into the record of the same commit, tree and site; any other record is begun anew. `old` is the record as
    // this run found it, for the whole's time while it rides; what is written is laid into the record read anew (below).
    let old = null;
    if (gate !== null) { try { old = existsSync(at(gateRecord(gate))) ? readJson(gateRecord(gate)) : null; } catch { old = null; } }
    const same = gate !== null && old !== null && old.commit === built.commit && old.tree === built.tree && sameDist(old.dist, built.dist) && Array.isArray(old.pairs);
    const run = () => ({ from: started, to: Date.now() });
    const timeNow = () => gateTime(same ? old : null, pairNames, run());
    let stoppedAt = null;
    for (const window of windows) {
      const firstWith = a['first-launch'] === 'all' ? inputs : [firstLaunchInput(window, inputs)];
      for (const input of inputs) {
        const name = `${window.name}-${input}`;
        // --pairs wide-keyboard,ipad-touch: only these windows and inputs of the grid.
        if (typeof a.pairs === 'string' && !a.pairs.split(',').includes(name)) continue;
        // Past the whole's time no pair is begun: it is owed a run again, and the gate's word is NOT GREEN.
        if (gate !== null && stoppedAt === null && timeNow() > limits.wholeMs) stoppedAt = timeNow();
        if (stoppedAt !== null) continue;
        const dir = `${OUT}/${name}`;
        rmSync(at(dir), { recursive: true, force: true });
        // The gate rides what the proof rides: O2's routes (routesOf; the lead's ruling of Dec 3, 2026, 4:24 PM MT;
        // his ruling of Dec 2, 9:34 PM MT, the first launch alone, is withdrawn). --routes rides otherwise under
        // --gate, and what the gate is owed and was not ridden is a fault of the pair, below.
        const owed = routesOf(input, [firstLaunchInput(window, inputs)]);
        const routes = routesOf(input, firstWith, gate !== null ? a.routes : undefined);
        const result = { window: window.name, input, pass: true, routes: [], faults: [] };
        let opened = null;
        try {
          for (const routeName of routes) {
           // Each route by itself: a route that fails leaves the pair's other route ridden and said.
           try {
            // A fresh page for each route: a run on hand does not end when a screen is opened from outside.
            if (opened) await closePage(opened, result);
            opened = await openPage(browser, server.url, window, input);
            let device = driver(input, opened, rules.sim.STEER_GRID, await stickRules(rules), null, { fake });
            if (device.connect) await device.connect();
            // What the page itself names as a stand-in (Game.standIns()): said once, kept with each result.
            result.standIns = await opened.page.evaluate(() => Object.values(window.showcase.info().game?.standIns ?? {}).flat().map((s) => String(s.id ?? s)));
            if (saidStandIns === null) {
              saidStandIns = result.standIns;
              console.log(`playproof: the page names ${saidStandIns.length} stand-in(s)${saidStandIns.length ? `: ${saidStandIns.join(', ')}. A stand-in that changes the rules makes the page's run another run than the registry's, and the headless replay then differs` : ''}`);
            }
            // PICK (the lead's ruling of the gate, Dec 2, 9:34 PM MT, asks each pair "from Main to its results" and
            // names no seed): the state-reading rider may be given more seeds than one (--seeds a,b,c) and rides
            // each in turn until a run ends at Clear. Every run tried is named in the line; the stills kept are the last run's.
            const seeds = live && typeof a.seeds === 'string' ? a.seeds.split(',').map(Number) : [tape.seed];
            const tried = [];
            let played = null;
            for (const seed of seeds) {
              if (played !== null) {
                for (const file of played.stills) rmSync(at(file), { force: true });
                await closePage(opened, result);
                opened = await openPage(browser, server.url, window, input);
                device = driver(input, opened, rules.sim.STEER_GRID, await stickRules(rules), null, { fake });
                if (device.connect) await device.connect();
              }
              // Under --gate a ride has its time (GATE_TIME): past it its page is closed and the pair is NOT GREEN.
              const ride = playRoute(opened, device, { ...tape, seed }, routeName, dir, live);
              const riding = opened;
              played = gate === null ? await ride : await withinTime(ride, limits.rideMs, () => riding.close());
              played.seed = seed;
              tried.push({ seed, end: played.end?.route ?? 'none', steps: played.steps });
              if (played.end?.route === 'clear') break;
            }
            played.tried = tried;
            const again = headless(rules, played, modules);
            if (!again.equal && played.replay) again.words += `; the same file played again in a fresh page: ${(again.browser = await samePageAgain(browser, server.url, window, played)).words}`;
            const inputsOf = againstRider(played, rider.replay);
            writeJson(`${dir}/${routeName}-replay.json`, played.replay);
            played.checkpoints = played.replay?.checkpoints?.length ?? 0;
            const { replay: _replay, ...kept } = played;
            result.routes.push({ ...kept, headless: again, compared: inputsOf });
            // PICK (the lead's ruling of the gate, Dec 2, 9:34 PM MT: "each from Main to its results with the headless replay equal"): a route passes
            // when the run reached its results and the headless replay is equal, by a death as by a Clear; the
            // record's `end` and `cleared` say which.
            if (!again.equal || played.end === null) result.pass = false;
           } catch (e) {
            result.pass = false;
            if (e instanceof PastTime) result.pastTime = true;
            result.faults.push(`the ${routeName} route: ${String(e.message ?? e).split('\n')[0]}`);
           }
          }
        } finally {
          if (opened) await closePage(opened, result);
        }
        if (gate !== null && REAL_FRAMES.pairs.includes(name)) {
          // The pair's real-frames leg, after its rides: a ride of its own time, as each ride is.
          try {
            const holder = {};
            const leg = await withinTime(realFrames(browser, server.url, window, input, rules, framesDir, { holder, software: !a.gpu }), limits.rideMs, () => holder.close?.());
            result.frames = { ...leg, joins };
            console.log(framesLine(leg, joins));
            if (leg.red && joins) { result.pass = false; result.faults.push(`the real-frames leg: ${leg.faults.join('; ')}`); }
          } catch (e) {
            result.pass = false;
            if (e instanceof PastTime) result.pastTime = true;
            result.faults.push(`the real-frames leg: ${String(e.message ?? e).split('\n')[0]}`);
          }
        }
        if (gate !== null) {
          const notRidden = owed.filter((r) => !routes.includes(r));
          if (notRidden.length) { result.pass = false; result.faults.push(`not ridden, and owed to the gate: the ${notRidden.join(' and the ')} route (--routes ${a.routes})`); }
        }
        if (!result.pass) failed++;
        results.push(result);
        const said = result.routes.map((r) => `${r.route}: ${live ? `seed ${r.seed}${r.tried.length > 1 ? ` (tried before: ${r.tried.slice(0, -1).map((t) => `seed ${t.seed} ${t.end} at step ${t.steps}`).join(', ')})` : ''}, ` : ''}end ${r.end ? r.end.route : 'none'}${live ? (r.end?.route === 'clear' ? ' (CLEARED: the whole level)' : ' (NOT cleared)') : ''}, ${r.steps} steps (tick ${r.tick}), state hash ${r.hash}, headless replay of ${r.compared} ${r.headless.equal ? 'EQUAL' : 'DIFFERS'} (${r.headless.words}), ${r.steers ? `${r.steers.asGiven} of the rider's ${r.steers.asked} steers taken as given (${r.steers.exact} of them number for number), ` : ''}${r.answers ? `${r.answers.asGiven} of the rider's ${r.answers.given} answers taken as given, ${r.answers.never ? `${r.answers.never} INPUT(S) THE RIDER NEVER GAVE (${Object.entries(r.answers.neverGiven).map(([k, n]) => `${n} ${k}`).join(', ')})` : '0 inputs the rider never gave'}${r.answers.focus === 'none' ? '' : `, the focus ${r.answers.focus}${r.answers.focus === 'read' ? ` (${r.answers.focusApart} time(s) not where the proof's presses put it)` : ''}`}, ` : ''}${r.view ? `view at start ${r.view.start ? `${r.view.start.w} x ${r.view.start.h}, ${r.view.start.hudTop === undefined ? 'no hudTop' : `hudTop ${r.view.start.hudTop}`}` : 'none'}, ${r.view.inputs} view input(s), ${r.view.withHudTop} with hudTop${r.view.list.length ? ` (${r.view.list.map((v) => `tick ${v.tick}: ${v.w} x ${v.h}, hudTop ${v.hudTop}`).join('; ')})` : ''}, ` : ''}${r.options && (r.options.start || r.options.given.length || r.options.inputs.length) ? `options: at start ${r.options.start ? JSON.stringify(r.options.start) : 'none'}, given by the proof ${r.options.given.map((g) => JSON.stringify(g)).join(' ') || 'none'}, in the page's replay ${r.options.inputs.map((g) => JSON.stringify(g)).join(' ') || 'none'}, ` : ''}${r.screens.length} screens, ${r.stills.length} stills, ${Math.round(r.wallMs / 100) / 10} s`).join(' | ');
        const line = `playproof: ${result.pass ? 'PASS' : result.pastTime ? 'NOT GREEN' : 'FAIL'}  ${name}  ${said}${result.faults.length ? `${said ? ' | ' : ''}${result.faults.join('; ')}` : ''}`;
        lines.push(line);
        console.log(line);
      }
    }
    writeJson(out, record({ made: mt(), fake, site: relative(at('.'), site), browser: launched.version, drawing: launched.drawing, rider: { path: rider.path, byHand, seed: tape.seed, level: tape.level, steps: tape.steps, notTurned: tape.notTurned, ...(chestChoice !== undefined && chestChoice !== CHEST_CHOICES[0] ? { chestChoice } : {}) }, seam: { routes: SEAM.routes, screens: SEAM.screens }, results }));
    console.log(`playproof: ${failed ? (stoppedAt !== null || results.some((r) => r.pastTime) ? 'NOT GREEN' : 'FAIL') : stoppedAt !== null ? 'NOT GREEN' : 'PASS'}  ${results.length - failed} of ${results.length} windows and inputs played to results with the headless replay equal${fake ? ' (FAKE PAGE)' : ''}; record: ${out}`);
    if (gate !== null) {
      // The record the gate reads (npm run gate -- --phase N, the line PLAY). The site's sum is taken before
      // the first pair and again after the last: a site that moved under the proof is no proof of either.
      const distAfter = distSum(site);
      const moved = !sameDist(distBefore, distAfter);
      const file = gateRecord(gate);
      // PICK (the lead's ruling of the gate, Dec 2, 9:34 PM MT, names `dirty` and not what counts as it): dirty as tools/browser.mjs's record() has it,
      // a tracked file changed. What is not tracked is counted beside it.
      const dirtyPaths = (git('status', '--porcelain', '--untracked-files=no') ?? '').split('\n').filter(Boolean);
      const untracked = (git('status', '--porcelain') ?? '').split('\n').filter((l) => l.startsWith('??')).length;
      const head = { commit: built.commit, tree: built.tree, dirty: dirtyPaths.length > 0, dist: built.dist };
      const pairs = results.map((r) => ({
        pair: `${r.window}-${r.input}`, window: r.window, input: r.input, pass: r.pass && !moved, ...(r.pastTime ? { pastTime: true } : {}), faults: r.faults,
        ...(r.frames ? { frames: (({ inputs: _inputs, ...leg }) => leg)(r.frames) } : {}),
        routes: r.routes.map((x) => ({
          route: x.route, seed: x.seed, tried: x.tried, end: x.end?.route ?? null, cleared: x.end?.route === 'clear', steps: x.steps, tick: x.tick, hash: x.hash,
          checkpoints: x.checkpoints, equal: x.headless.equal, stills: x.stills, view: x.view, options: x.options, steers: x.steers, answers: x.answers, wallMs: x.wallMs,
        })),
      }));
      // The record of the same commit, tree and site takes this run's pairs. It is read anew here, inside the
      // hold (withHold): a run beside this one may have laid its pairs in since this run began.
      const names = gatePairs();
      const rec = withHold(at(file), () => {
        let now = null;
        try { now = existsSync(at(file)) ? readJson(file) : null; } catch { now = null; }
        const kept = now !== null && now.commit === built.commit && now.tree === built.tree && sameDist(now.dist, built.dist) && Array.isArray(now.pairs) ? now : null;
        const merged = layPairs(kept ? kept.pairs : null, pairs, names);
        const runs = gateRuns(kept, pairNames, run());
        const wallMs = spansMs(runs);
        const { pass, word, missing, notPassed, pastTime, again } = gateVerdict({ names, pairs: merged, moved, wallMs, stoppedAt, limits });
        // The command that rides what is owed again, said with NOT GREEN (the ruling of 5:58 PM MT: "with the command").
        const command = `npm run playproof -- --gate ${gate}${again.length ? ` --pairs ${again.join(',')}` : ''}`;
        const made = record({
          phase: gate, ...head, dirtyPaths: dirtyPaths.length, untrackedPaths: untracked, pass, missing, notPassed, distMovedDuringTheProof: moved,
          notGreen: word === 'NOT GREEN', pastTime, ...(word === 'NOT GREEN' ? { command } : {}), limits,
          made: mt(), level: tape.level, seeds: String(a.seeds ?? a.seed), browser: launched.version, drawing: launched.drawing,
          standIns: saidStandIns ?? (kept ? kept.standIns : []), wallMs, runs, pairs: merged,
        });
        writeJson(file, made);
        return made;
      });
      console.log(gateLine(rec, file, Date.now() - started));
      return rec.pass ? 0 : 1;
    }
    return failed ? 1 : 0;
  } finally {
    if (browser) await browser.close();
    if (server) await server.close();
    await rules.close();
    rmSync(at(riderDir()), { recursive: true, force: true });
  }
}

if (process.argv[1] && at(process.argv[1]) === at('tools/playproof.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`playproof: ${e.message ?? e}`);
    process.exit(1);
  });
}
