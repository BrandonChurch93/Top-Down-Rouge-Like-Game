// npm run view (REQUEST R6, kit/REQUESTS.md): the REAL level drawn from a replay at a given tick in a named
// window, as a PNG, and a clip of N seconds from that tick as an MP4. The picture is the game's own: the
// build of the working tree (built again when dist/ is older than its sources, so a branch shows its own
// work), opened headless in the game's page, the replay loaded and stepped there, the canvas read
// (window.showcase.loadReplay, toTick, gamePng). There is no second drawing path: the engine is the one of
// the judged list's views (tools/views.mjs), and `--unit` hands a unit's id on to it.
//
//   npm run view -- --replay <file> --tick <n>            a still at step n of the replay
//   npm run view -- --replay <file> --second <s>          a still at second s (s times the rules' steps a second)
//   --clock step|world|wave    the clock --tick counts on (default step: the tick the replay's inputs carry;
//                              world: the rules' world tick; wave: the wave clock's tick)
//   --window wide|ipad|phoneUpright|phoneSideways|all     the window (default wide; comma separated for several)
//   --clip <seconds>           also a clip of that many seconds from the tick, an MP4 beside the still
//                              (a Level Up hand in it is held 2.5 s by the recorder and the clip plays longer
//                              by the held pictures: tools/views.mjs, HAND_HELD; the line and the record say so)
//   --no-still                 the clip alone
//   --scroll end               the still with the screen's list turned to its end, as a player's mouse
//                              wheel turns it, where the hand finds it (the window's middle first: tools/lib/
//                              game-page.mjs, WHEEL_PLACES); the list is turned back after the still
//   --after-end <calls>        the still that many calls of the loop after the ride's last step, inside the
//                              death moment and before the end's screen stands (the place must be the ride's
//                              last step, and the ride must end by a death): the knight's fall, call by call
//   --fps N                    the clip's pictures a second (default: one a step of the rules)
//   --diagnostic none|standins the scene's diagnostic view
//   --flashing on|reduced|off  the setting Flashing as the app would tell the scene, handed to the page before
//                              the still or the clip is made; on (the setting's first choice) unless named; the
//                              record says the word asked and the word the scene was told
//   --interface off            the level without the interface over it
//   --out <dir>                the folder (default out/work/view/)
//   --keep-frames              keep the clip's pictures beside it
//   --gpu                      draw on the graphics card, not in software
//   npm run view -- --unit <id> [...]                     the unit's views (units.<id>.views): tools/views.mjs
//   npm run view -- --list                                the judged list (kit/07-QUALITY-BAR.md l.99 on): a row
//                              a view of every unit, from units.<id>.views, with what it shows, its seed, level,
//                              second, window and replay, or who it waits on; kept in <out>/judged-list.md
//
// <file> is a path from the repo's root or a name under replays/. The files are named
// <replay>-s<step>-<window>.png and <replay>-s<step>-<window>-<seconds>s.mp4; the record is <out>/view.json.
// Printed for each file: its size, its hash, the step, the world tick and the second it shows, the count of
// pictures and the range of ticks of a clip, and what it cost in seconds.
//
// A replay holds the cap row and the camera's field of the window it was recorded in. In another window the
// rules play it step for step all the same, and the drawing is that window's; the field's edges (where
// enemies enter and leave) stay the recording window's. The command says so by name on each such file.
// PICK (kit/REQUESTS.md R6 asks for one replay "in the four windows"; kit/07-QUALITY-BAR.md l.97 fixes a
// judged view to its window): a still of R6 is written in any window with that word; a judged view is not.
//
// The exit code is 0 only when every file asked for was written.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import { args, at, mt, readJson, writeJson } from './lib.mjs';
import { ensureBuilt, launch, record, serveDist } from './browser.mjs';
import { afterEndSaid, SCROLLS, turnedWords, windowNames, windowsAsked } from './lib/game-page.mjs';
import { committedReplayFiles, configWindows, isCommitted, CONFIG } from './lib/views-read.mjs';
import { countLine, judgedRows, judgedText } from './lib/judged-list.mjs';
import { JUDGED_DIR, isRefusal, knownWords, openRules, readReplay } from './lib/replay-run.mjs';
import { refuseDataOnDisk } from './lib/judged-data.mjs';
import { rideReadings } from './lib/judged-ride.mjs';
import { WORDS as VIEWS_WORDS, capWords, clipLength, encoderFound, headlessHashes, heldWords, main as unitViews, writeWindow } from './views.mjs';

export const OUT = 'out/work/view';
export const CLOCKS = ['step', 'world', 'wave'];
export const DIAGNOSTICS = ['none', 'standins'];
/** The choices of the setting Flashing, in the plan's order (game-plan/GAME-PLAN-settings.md l.36); the first is the setting's start. tests/capture/view.test.ts holds them against the settings table. */
export const FLASHINGS = ['on', 'reduced', 'off'];
const ALL = 'all';

/** A number of zero or more given to an option, or a fault by the option's name. */
function amount(value, option, whole) {
  const n = typeof value === 'string' && value.trim() !== '' ? Number(value) : NaN;
  if (!(n >= 0) || !Number.isFinite(n) || (whole && !Number.isInteger(n))) throw new Error(`${option} takes ${whole ? 'a whole number' : 'a number'} of zero or more, got ${value === true ? 'nothing' : `"${value}"`}.`);
  return n;
}

/**
 * What the command line asks, read with no file opened and no browser: throws by name on what is missing or
 * wrong. `windows`: the names of the game's windows.
 * @param {Record<string, unknown> & { _: string[] }} a
 * @param {string[]} windows
 */
export function askOf(a, windows) {
  if (typeof a.replay !== 'string') throw new Error('Usage: npm run view -- --replay <file> (--tick <n> | --second <s>) [--window wide|ipad|phoneUpright|phoneSideways|all] [--clip <seconds>] [--scroll end] [--after-end <calls>] [--diagnostic none|standins] [--flashing on|reduced|off] [--out <dir>]   or   npm run view -- --unit <id>');
  if ((a.tick === undefined) === (a.second === undefined)) throw new Error('Name the place in the replay once: --tick <n> or --second <s>.');
  const clock = a.clock === undefined ? CLOCKS[0] : a.clock;
  if (!CLOCKS.includes(clock)) throw new Error(`There is no clock "${a.clock}". The clocks are: ${CLOCKS.join(', ')}.`);
  if (a.second !== undefined && a.clock !== undefined) throw new Error('--clock goes with --tick; a second is counted on the steps.');
  const place = a.tick !== undefined ? { tick: amount(a.tick, '--tick', true), clock } : { second: amount(a.second, '--second', false) };
  const named = a.window === undefined ? [windows[0]] : String(a.window).split(',').map((s) => s.trim()).filter(Boolean);
  const asked = named.includes(ALL) ? windows : named;
  const unknown = asked.filter((n) => !windows.includes(n));
  if (unknown.length || asked.length === 0) throw new Error(`There is no window "${unknown.join('", "')}". The windows are: ${windows.join(', ')}, or ${ALL}.`);
  const diagnostic = a.diagnostic === undefined ? DIAGNOSTICS[0] : a.diagnostic;
  if (!DIAGNOSTICS.includes(diagnostic)) throw new Error(`There is no diagnostic view "${a.diagnostic}". The views are: ${DIAGNOSTICS.join(', ')}.`);
  const flashing = a.flashing === undefined ? FLASHINGS[0] : a.flashing;
  if (!FLASHINGS.includes(flashing)) throw new Error(`There is no Flashing "${a.flashing === true ? '' : a.flashing}". The choices are: ${FLASHINGS.join(', ')}.`);
  const clip = a.clip === undefined ? null : amount(a.clip, '--clip', false);
  if (clip === 0) throw new Error('--clip takes a length in seconds above 0.');
  const still = a['no-still'] === undefined;
  if (!still && clip === null) throw new Error('--no-still leaves nothing to write without --clip <seconds>.');
  if (a.interface !== undefined && a.interface !== 'off' && a.interface !== 'on') throw new Error('--interface takes on or off.');
  // The still's list turned as a player's wheel turns it (tools/lib/game-page.mjs, turnToEnd): a word of SCROLLS.
  if (a.scroll !== undefined && !SCROLLS.includes(a.scroll)) throw new Error(`--scroll takes ${SCROLLS.join(', ')}, got ${a.scroll === true ? 'nothing' : `"${a.scroll}"`}.`);
  if (a.scroll !== undefined && !still) throw new Error('--scroll is of the still: a clip is the ride as it runs, and --no-still leaves no still to turn.');
  // The still some calls of the loop after the ride's last step, inside the death moment (tools/views.mjs): a whole number.
  const afterEnd = a['after-end'] === undefined ? null : amount(a['after-end'], '--after-end', true);
  if (afterEnd !== null && !still) throw new Error('--after-end is of the still: --no-still leaves no still to take.');
  if (afterEnd !== null && a.scroll !== undefined) throw new Error('--after-end and --scroll do not go together: in the death moment no list stands to be turned.');
  if (afterEnd !== null && clip !== null) throw new Error('--after-end and --clip do not go together: a clip is the ride as it runs, and it ends with the ride.');
  return {
    replay: a.replay, place, windows: asked, diagnostic, flashing, clip, still, interface: a.interface !== 'off', scroll: a.scroll === undefined ? null : a.scroll, afterEnd,
    fps: a.fps === undefined ? null : amount(a.fps, '--fps', false), out: typeof a.out === 'string' ? a.out : OUT, keepFrames: a['keep-frames'] !== undefined,
  };
}

/** The names of the files of one window: `<replay>-<place>-<window>[-standins][-flashing-<word>][-plain]`, the still's with `-scroll-<word>` where its list is turned, and the clip's with its length. */
export function fileNames(replayPath, place, window, ask) {
  const stem = basename(replayPath).replace(/\.json$/, '');
  const at_ = place.tick !== undefined ? `${place.clock === CLOCKS[0] ? 's' : place.clock === 'world' ? 't' : 'w'}${place.tick}` : `sec${String(place.second).replace('.', '_')}`;
  const more = `${ask.diagnostic === DIAGNOSTICS[0] ? '' : `-${ask.diagnostic}`}${ask.flashing === FLASHINGS[0] ? '' : `-flashing-${ask.flashing}`}${ask.interface ? '' : '-plain'}`;
  const base = `${stem}-${at_}-${window}${more}`;
  return { still: `${base}${ask.scroll ? `-scroll-${ask.scroll}` : ''}${Number.isInteger(ask.afterEnd) ? `-after-end-${ask.afterEnd}` : ''}.png`, clip: ask.clip === null ? null : `${base}-${String(ask.clip).replace('.', '_')}s.mp4` };
}

const seconds = (n) => `${n.toFixed(2)} s`;
/** How the page's state was held against the replay, in words. */
const proofWords = (r) => (r.stateEqual === 'headless' ? `state ${r.stateHash} equal to the rules played headless to that step` : `${r.checkpointsMet} checkpoints met`);

/**
 * The judged list, printed: the table of tools/lib/judged-list.mjs from the config as it stands, each replay
 * held against the rules of this tree (a replay of another data set is named as outgrown) and against git (a
 * view's replay is a committed one). Exit 0 when no view names a replay that is missing, outgrown or not
 * committed; a view that is not set yet is no fault of the command and is counted.
 */
export async function list(a) {
  const cfg = readJson(CONFIG);
  const out = typeof a.out === 'string' ? a.out : OUT;
  let rules = null;
  const said = new Map();
  let made;
  try {
    // The rules are opened only when a view names a replay: an empty list needs none.
    const first = judgedRows(cfg, { windows: configWindows(cfg), files: committedReplayFiles() });
    if (first.rows.some((r) => r.replay !== null)) rules = await openRules();
    const refused = (found) => {
      if (!said.has(found.path)) {
        let why = null;
        try {
          rules.sim.refuseReplay(found.replay, rules.data);
          if (isCommitted(found.path) === false) why = 'the file is not committed as it stands';
        } catch (e) {
          why = isRefusal(e) ? `${e.name}: ${e.message}` : e.message;
        }
        said.set(found.path, why);
      }
      return said.get(found.path);
    };
    made = rules === null ? first : judgedRows(cfg, { windows: configWindows(cfg), files: committedReplayFiles(), refused });
  } finally {
    if (rules !== null) await rules.close();
  }
  // The readings of the rides (Keep a way out), as the setter wrote them beside the replays.
  const readme = `${JUDGED_DIR}/README.md`;
  const rides = existsSync(at(readme)) ? rideReadings(readFileSync(at(readme), 'utf8')) : [];
  const text = judgedText(made, cfg, rides);
  process.stdout.write(text);
  mkdirSync(at(out), { recursive: true });
  writeFileSync(at(out, 'judged-list.md'), text);
  writeJson(`${out}/judged-list.json`, record({ made: mt(), config: CONFIG, views: made.views, set: made.set, units: made.units, unitsWhole: made.unitsWhole, waiting: made.waiting, rows: made.rows, rides }));
  // A view of a screen on the save of a ride (`ridden`) names a replay too: one missing or outgrown is a fault.
  const faults = made.rows.filter((r) => !r.set && (r.seed !== null || typeof r.ridden === 'string'));
  for (const r of faults) console.error(`view: FAIL  ${r.unit} ${r.viewWord}: ${r.state}`);
  console.error(`view: ${faults.length === 0 ? 'PASS' : 'FAIL'}  ${countLine(made)} Kept: ${out}/judged-list.md`);
  return faults.length === 0 ? 0 : 1;
}

/** The words of a still or a clip of a replay: the ones that take a value, and the ones that are said alone. */
const REPLAY_WORDS = {
  replay: 'value', tick: 'value', second: 'value', clock: 'value', window: 'value', clip: 'value', 'no-still': 'alone', fps: 'value', scroll: 'value', 'after-end': 'value',
  diagnostic: 'value', flashing: 'value', interface: 'value', out: 'value', 'keep-frames': 'alone', gpu: 'alone',
};
/** The words that go with `--unit`: the ones tools/views.mjs takes for a unit's views (not its `--moments`). */
const UNIT_WORDS = { unit: 'value', ...Object.fromEntries(Object.entries(VIEWS_WORDS).filter(([word]) => word !== 'moments')) };
/** The words that go with `--list`. */
const LIST_WORDS = { list: 'alone', out: 'value' };
/** Every word of the command. */
export const WORDS = { ...REPLAY_WORDS, ...UNIT_WORDS, ...LIST_WORDS };

/** The command. @param {{ _?: string[], [word: string]: unknown }} [a] the words of the command line (tools/lib.mjs, args) */
export async function main(a = args()) {
  // Before anything is read or built: a word that is not the command's is refused (tools/lib/replay-run.mjs,
  // knownWords), then a word that does not go with what was asked (the list, a unit's views, a replay's still).
  const head = 'tools/view.mjs';
  knownWords(a, WORDS, { tool: 'npm run view', head });
  // Then, before a ride is played, drawn or stored: the data on disk is the data set the MANIFEST names, or
  // the command ends here with NOT JUDGED (row O2013; tools/lib/judged-data.mjs).
  refuseDataOnDisk();
  if (a.list !== undefined) {
    knownWords(a, LIST_WORDS, { tool: 'npm run view -- --list', head });
    return list(a);
  }
  if (a.unit !== undefined) {
    knownWords(a, UNIT_WORDS, { tool: 'npm run view -- --unit <id>', head });
    const { unit, ...rest } = a;
    return unitViews({ ...rest, _: [unit] });
  }
  knownWords(a, REPLAY_WORDS, { tool: 'npm run view -- --replay <file>', head });
  const cfg = readJson(CONFIG);
  const ask = askOf(a, windowNames(cfg));
  const startedAt = process.hrtime.bigint();
  const since = () => Number(process.hrtime.bigint() - startedAt) / 1e9;

  // The replay, refused by name before a browser when it is of another data set or another file format.
  const rules = await openRules();
  const hz = rules.data.stepHz;
  let found;
  try {
    found = readReplay(ask.replay);
    found = { path: relative(at('.'), found.path), replay: found.replay };
    rules.sim.refuseReplay(found.replay, rules.data);
  } catch (e) {
    await rules.close();
    console.error(`view: FAIL  ${ask.replay}: ${isRefusal(e) ? `REFUSED (${e.name}): ` : ''}${e.message}`);
    return 1;
  }
  try {
    return await write(a, cfg, ask, rules, hz, found, since);
  } finally {
    await rules.close();
  }
}

async function write(a, cfg, ask, rules, hz, found, since) {
  const committed = isCommitted(found.path);
  const fps = ask.fps ?? hz;
  if (!(fps > 0)) throw new Error('--fps is a number above 0.');
  const encoder = ask.clip === null ? null : encoderFound();
  if (ask.clip !== null && encoder === null) throw new Error('This machine has no ffmpeg: a clip is not made. Leave --clip out for the stills.');

  const built = ensureBuilt();
  const buildSeconds = since();
  const site = await serveDist();
  const launched = await launch({ gpu: Boolean(a.gpu) });
  const results = [];
  const headless = headlessHashes(rules);
  try {
    for (const window of windowsAsked(ask.windows, cfg)) {
      const names = fileNames(found.path, ask.place, window.name, ask);
      const common = { replay: found, anyWindow: true, diagnostic: ask.diagnostic, flashing: ask.flashing, flashingMust: ask.flashing !== FLASHINGS[0], interface: ask.interface };
      const jobs = [];
      if (ask.still) jobs.push({ ...common, file: names.still, entry: { name: names.still, kind: 'still', view: { ...ask.place, window: window.name, ...(ask.scroll === null ? {} : { scroll: ask.scroll }), ...(ask.afterEnd === null ? {} : { afterEnd: ask.afterEnd }) } } });
      if (ask.clip !== null) jobs.push({ ...common, file: names.clip, entry: { name: names.clip, kind: 'clip', view: { ...ask.place, window: window.name, lengthSeconds: ask.clip } } });
      results.push(...await writeWindow(launched.browser, site.url, window, jobs, hz, fps, ask.out, ask.keepFrames, headless));
    }
  } finally {
    await launched.browser.close();
    await site.close();
  }

  const written = results.filter((r) => !r.fault);
  const pass = results.length > 0 && written.length === results.length;
  console.log(`view: ${found.path}${committed === true ? '' : ' (NOT committed)'}: seed ${found.replay.seed} of ${found.replay.start.level}, ${found.replay.steps} steps, recorded on the cap row ${found.replay.capRow}${found.replay.start.view ? ` in a field of ${found.replay.start.view.w} by ${found.replay.start.view.h}` : ''}; the build ${built ? 'made now from the working tree' : 'of dist/, newer than its sources'}; drawn in ${launched.drawing}`);
  for (const r of results) {
    if (r.fault) { console.log(`view:   FAIL  ${r.name} (${r.window}): ${r.fault}`); continue; }
    const own = `; Flashing ${r.flashing}${r.flashingTold === null ? ' (asked; the page does not say what the scene was told)' : ' (the scene was told so)'}${r.ownWindow ? '' : `; NOT this window's own replay: the field's edges are the recording window's`}`;
    if (r.kind === 'still') console.log(`view:   still ${r.file}: ${r.width} x ${r.height}, ${r.bytes} bytes, sha256 ${r.sha256.slice(0, 12)}; step ${r.step} (world tick ${r.run.tick}, second ${r.second.toFixed(2)}), the screen ${r.screen.id}/${r.screen.moment}, ${proofWords(r)}${turnedWords(r)}${afterEndSaid(r)}; cost ${seconds(r.seconds)}${own}`);
    else console.log(`view:   clip  ${r.file}: ${r.width} x ${r.height}, ${r.bytes} bytes, sha256 ${r.sha256.slice(0, 12)}; ${clipLength(r)}${heldWords(r.held, r.fps)}${capWords(r)}, steps ${r.firstStep} to ${r.lastStep} (world ticks ${r.firstTick} to ${r.lastTick}), ${proofWords(r)}; cost ${seconds(r.seconds)} (${seconds(r.picturesSeconds / (r.ridePictures ?? r.pictures))} a picture)${own}`);
  }
  writeJson(`${ask.out}/view.json`, record({
    made: mt(), replay: found.path, replayCommitted: committed, seed: found.replay.seed, level: found.replay.start.level, capRow: found.replay.capRow,
    place: ask.place, stepHz: hz, clipSeconds: ask.clip, scroll: ask.scroll, clipFps: ask.clip === null ? null : fps, diagnostic: ask.diagnostic, flashing: ask.flashing, interface: ask.interface,
    encoder, browser: launched.version, drawing: launched.drawing, builtNow: built, buildSeconds, wholeSeconds: since(), pass, files: results,
  }));
  console.log(`view: ${pass ? 'PASS' : 'FAIL'}  ${written.length} of ${results.length} files written in ${seconds(since())}${built ? ` (${seconds(buildSeconds)} of it the build)` : ''}; record: ${ask.out}/view.json`);
  return pass ? 0 : 1;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/view.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`view: ${e.message ?? e}`);
    process.exit(1);
  });
}
