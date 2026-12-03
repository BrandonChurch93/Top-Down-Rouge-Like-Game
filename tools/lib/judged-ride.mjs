// A ride for the judged list (kit/07-QUALITY-BAR.md l.97: the Builder "commits the replay they come from"):
// one of the riders of bots/ rides a level in a NAMED window of config/showcase.json, with that window's
// camera rectangle and cap row as the game's page gives them, and the replay of the ride is the file a view
// of that window comes from. The riders' own command rides in the wide window alone (bots/command.ts,
// WINDOW_NAME); a judged view needs a replay recorded in its own window (tools/lib/views-read.mjs).
//
// Nothing of bots/ or src/ is written here: the riders' policy, their starts and their one run are imported
// as they are. No number of the game is typed: the view's area is the data's, the HUD strip the app's.
export const BOTS = 'bots/index.ts';
const WINDOW_RULE = 'src/ui/window-rule.ts';
const HUD_TOP = 'src/ui/hud-top.ts';
const DATA_INDEX = 'src/data/index.ts';
const FLOW = 'src/ui/flow.ts';
/** The plan's lists of screens, where a screen has its name (the same two the walk reads, tools/lib/walk-list.mjs). */
export const SCREEN_LISTS = ['src/data/ui/screens_run.json', 'src/data/ui/screens_menus.json'];

/**
 * What a run starts with in a window: the camera's rectangle at 1.00x with the top HUD strip, and the cap row.
 * It is what src/app/core.ts gives a run started from a screen (viewNow, capRowOfWindow): the window as the
 * reference shape it is, its layout by the window rule, the strip at the Text size a new save has.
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
  const layout = windowRule.layoutWindow(windowRule.referenceWindow(name, size));
  const share = hudTop.hudTopShare(layout, settings.settingNumber('text_size_pct'));
  // LR515 (i), as src/app/core.ts reads it: no touch, the computer's row; else the row of the family the window got.
  const capRow = layout.family === 'computer' ? 'computer' : layout.family === 'ipad' ? 'ipad' : 'phone';
  return { window: name, view: rules.sim.viewOf(size.width / size.height, rules.data, share), capRow, family: layout.family, hudTopShare: share };
}

/**
 * One ride: the rider of that name on that level and seed, in the window whose start is given. Gives the
 * replay file as `sim.replay()` holds it. `firstRun` marks the run as the first of a new save, as the game's
 * page does for the Ride of the Title.
 * @param {{ sim: object, data: object, load: (file: string) => Promise<object> }} rules
 * @param {{ read: (file: string) => string }} io
 * `keptAlive` is the contract's switch of a test (RunStart.keptAlive, src/sim/contract/types.ts): off unless
 * asked, and a ride that has it says so in its file's start.
 * @param {{ level: string, rider: string, seed: number, start: { view: object, capRow: string }, firstRun?: boolean, buildCommit?: string, keptAlive?: boolean }} ask
 */
export async function recordRide(rules, io, ask) {
  const bots = await rules.load(BOTS);
  const { sim, data } = rules;
  if (!bots.RIDER_NAMES.includes(ask.rider)) throw new Error(`There is no rider "${ask.rider}". The riders are: ${bots.RIDER_NAMES.join(', ')}.`);
  const score = bots.readCardScore(io.read(bots.MODEL_FILE)).value;
  const recipes = bots.readRecipes(io.read(bots.SYSTEMS_FILE), io.read(bots.BUILD_FILE), bots.weaponIdsByName(data)).value;
  const start = bots.riderStart(ask.rider, { level: ask.level, view: ask.start.view, modelWay: false, data });
  if (ask.firstRun) start.firstRun = true;
  if (ask.keptAlive) start.keptAlive = true;
  const run = sim.createSim(structuredClone(start), ask.seed, ask.start.capRow, sim.buildModules(), { data, buildCommit: ask.buildCommit ?? '' });
  const mind = bots.makeMind({ data, seed: ask.seed, score, recipes, modelWay: false, lord: bots.levelFactsOf(ask.level, data).lord });
  const replay = bots.playRun(run, mind, { data, aliveAtS: [] }).replay;
  if (replay.end === null || replay.end === undefined) throw new Error(`the ride of ${ask.level} (rider ${ask.rider}, seed ${ask.seed}) reached no end`);
  return replay;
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
export function traceOf(rules, replay) {
  const { sim, data } = rules;
  sim.refuseReplay(replay, data);
  const inputs = new Map();
  for (const input of replay.inputs) {
    const { tick, ...body } = input;
    if (inputs.has(tick)) inputs.get(tick).push(body);
    else inputs.set(tick, [body]);
  }
  const run = sim.createSim(structuredClone(replay.start), replay.seed, replay.capRow, sim.buildModules(), { data, buildCommit: replay.buildCommit ?? '' });
  const trace = [factsOf(run.state, 0)];
  for (let step = 0; step < replay.steps; step++) {
    run.step(inputs.get(step) ?? []);
    trace.push(factsOf(run.state, step + 1));
  }
  return { trace, hash: run.hash(), end: run.state.run.end === null ? null : { ...run.state.run.end }, state: run.state };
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

/** What one state holds for the rules: the enemies in the view (as bots/play.ts counts them), what stops the world, the boss and its marks. */
export function factsOf(state, step) {
  const { view } = state;
  const halfW = view.w / 2;
  const halfH = view.h / 2;
  let inView = 0;
  for (const e of state.enemies) if (Math.abs(e.pos.x - view.x) <= halfW + e.radius && Math.abs(e.pos.y - view.y) <= halfH + e.radius) inView += 1;
  let bossMarks = 0;
  for (const h of state.hazards) if (h.owner === 'boss' && h.phase === 'tell') bossMarks += 1;
  const overlay = state.run.overlay;
  const boss = state.boss;
  return {
    step, inView, overlay: overlay === null ? null : overlay.kind, stage: overlay !== null && typeof overlay.stage === 'string' ? overlay.stage : null,
    paused: state.run.pause !== null, boss: boss === null ? null : { fight: boss.fight, last: boss.last, stage: boss.stage }, bossMarks, ended: state.run.end !== null,
  };
}

/** `phoneUpright` as `phone-upright`, `LA1.1` as `la1-1`: the words of a file's name, lower case with hyphens. */
export const fileWord = (text) => String(text).replace(/([a-z0-9])([A-Z])/g, '$1-$2').replace(/[^A-Za-z0-9]+/g, '-').replace(/^-+|-+$/g, '').toLowerCase();

/** The name of a judged replay's file: the level, the rider, the seed and the window it was recorded in. */
export const replayName = (level, rider, seed, window) => `${fileWord(level)}-${fileWord(rider)}-seed-${seed}-${fileWord(window)}.json`;
