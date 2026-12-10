// WHICH KEYS OF A LORD'S PART THE GAME EVER LAYS, AND FOR HOW MANY TICKS.
//
// Asked by the knight's painter (his mail of Dec 10, 2026, 11:38 AM MT; rows O1704 and O1650 of work/OWED.md):
// "I painted and cured keys the game seldom or never lays, and learned it only by scratch probes." This tool is
// that probe kept: it rides the lord's level by the real rules to his death, in several ways of steering the
// rider, and after every tick asks the build's own scene for its picture; the lord's own painter says which key
// of his part it lays. No picture is made and none is read back.
//
//   node tools/keys-laid.mjs                      ride, print every key with its ticks and the keys never laid,
//                                                 and write out/work/keys-laid/<part>.json
//   node tools/keys-laid.mjs --write              the same, and keep the record: tools/keys-laid/<part>.json
//   node tools/keys-laid.mjs --check              ride, and compare with the kept record: exit code 1 where they
//                                                 part ways (the rules, the scene or the part moved under it)
//   --part <part>      a lord's part of src/world/bodies/lord.ts (LORDS); by default the first
//   --seed <n>         the run's seed; by default 1 (the knight's painter's probes rode it)
//   --window <name>    the judged window of config/showcase.json the scene draws in; by default wide
//   --ways a,b         the ways of riding his fight (tools/lib/keys-laid.mjs, WAYS); by default all
//   --most-s <n>       the most seconds of the rules' clock a ride goes on after his entry; the tool's own stop
// Exit code 0 where the rides were made (a key never laid fails nothing here: tests/tools/keys-laid.test.ts
// holds the kept record, a key to a test); 1 for --check that differs; 2 where no ride could be made.
//
// WHAT IS RIDDEN, and what is the tool's own (none of it a number of the game):
//   - the rules: createSim of src/sim/index.ts with the registry's modules, the first ride's start in the
//     lord's own level (the level of his land whose row holds the lord's fight, read from the data), the
//     knight kept alive (RunStart.keptAlive, the contract's own switch of a test), the cap row of the window as
//     the bodies' dev page says it (src/world/bodies/dev/rows.mjs);
//   - the picture: createLevelScene of src/scenes/level/index.ts, ticked with every step's events and asked
//     to draw after every tick the fight stands; the one line of the register is the lord's
//     (paintedAs(LORD_FORM, lordPainter(lordBody(...)))), over a book of frames that holds the keys of
//     assets-src/<part>/keys/index.json, their outline frames and the shared shadow. He is handed to his
//     painter only where the scene lists him, as in the game;
//   - the rider: until the lord enters, at any body whose fight locks a ring and else the slow round; from the
//     tick he enters, each way of WAYS from a copy of that tick's state (resumeSim), so the ways share one entry.
// PICKS, each the reading easiest to undo (the painter's mail asks for rides "on the bodies' dev page"):
//   1. The rides are made under Node, with no page and no browser: the same rules, the same scene and the same
//      painter as the page's, a whole fight in seconds and nothing of a pack on the disk. What the page adds
//      (its own way 'meet' that goes at a painted elite first, its windows' pictures) is not here: a figure of
//      this tool is of ITS rides, and says so. To undo: the same count through tools/browser.mjs on the page.
//   2. Every way begins with a new scene at his entry (the scene's memory of the level before it is not
//      carried): the keys read the item's own words, which the scene makes from the state and the fight's events.
//   3. The seconds a turn of the slow round are read off the page's file (dev.ts, `const ROUND_S`), as the
//      knight's painter's own script reads them, and are refused where the page names them no more.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { pathToFileURL } from 'node:url';
import { args, at, config } from './lib.mjs';
import { openTs } from './load-ts.mjs';
import { WAYS, WAY_TO_ENTRY, inputsOf, keyOf, linesOf, recordOf, recordsDiffer, tally } from './lib/keys-laid.mjs';
import { pageRowOf } from '../src/world/bodies/dev/rows.mjs';

/** Where the kept record of a part stands, and where a ride that is not kept is written. */
export const KEPT_DIR = 'tools/keys-laid';
export const OUT_DIR = 'out/work/keys-laid';
/** The tool's own stop: the most seconds of the rules' clock ridden after his entry, and to it. No number of the game. */
const MOST_S = 1500;
/** The forms whose fight locks a ring, by the rules' own words of a body's form (the dev page's LORDS). */
const RING = ['giant', 'boss'];

/** The keys of a part, by the list its painter keeps beside them. @param {string} part @returns {string[]} */
export function keysOfPart(part) {
  const file = `assets-src/${part}/keys/index.json`;
  if (!existsSync(at(file))) throw new Error(`keys laid: ${file} is not in this tree`);
  return Object.keys(JSON.parse(readFileSync(at(file), 'utf8')).keys ?? {});
}

/** The head's data set, as src/data/MANIFEST.json names it. @returns {string} */
export function dataSetNow() {
  return String(JSON.parse(readFileSync(at('src/data/MANIFEST.json'), 'utf8')).dataSetHash ?? '');
}

/**
 * Ride the lord's level and count the keys. @param {{ part?: string, seed: number, window: string, ways: string[], mostS: number, say?: (line: string) => void }} of
 */
export async function ride(of) {
  const say = of.say ?? (() => {});
  // PixiJS only wants a `navigator` to be imported under Node (tests/scenes/level/view.test.ts): no canvas is made.
  if (!('navigator' in globalThis)) globalThis.navigator = { userAgent: 'node', maxTouchPoints: 0 };
  const roundS = Number((/const ROUND_S = ([0-9.]+);/.exec(readFileSync(at('src/world/bodies/dev/dev.ts'), 'utf8')) ?? [])[1]);
  if (!(roundS > 0)) throw new Error('keys laid: the bodies\' dev page names no ROUND_S any more (src/world/bodies/dev/dev.ts)');
  const size = config().windows[of.window];
  if (!size) throw new Error(`keys laid: config/showcase.json names no window "${of.window}"`);
  const ts = await openTs();
  try {
    const sim = await ts.load('src/sim/index.ts');
    const world = await ts.load('src/world/index.ts');
    const lords = await ts.load('src/world/bodies/lord.ts');
    const plan = await ts.load('src/world/bodies/plan.ts');
    const regular = await ts.load('src/world/bodies/regular.ts');
    const scenes = await ts.load('src/scenes/level/index.ts');
    const data = await ts.load('src/data/index.ts');
    const lord = of.part === undefined ? lords.LORDS[0] : lords.LORDS.find((l) => l.part === of.part);
    if (!lord) throw new Error(`keys laid: "${of.part}" is no lord's part: ${lords.LORDS.map((l) => l.part).join(', ')}`);
    const keys = keysOfPart(lord.part);
    const built = sim.buildData();
    const row = built.tables.levels.find((l) => l.number === lord.land)?.levels.find((l) => l.fights.some((x) => x.lord === true));
    if (!row) throw new Error(`keys laid: land ${lord.land} has no level with the lord's fight`);
    const level = `LA${lord.land}.${row.level}`;
    const hz = data.settingNumber('sim_step_hz');
    const steering = { hz, grid: sim.STEER_GRID, roundS, ring: RING };

    // the one line of the register: his own painter, over the keys of the part's list
    const held = new Set([regular.SHADOW_FRAME, ...keys.flatMap((k) => [`${lord.part}/${k}`, `${lord.part}/edge-${k}`])]);
    const book = (name) => (held.has(name) ? { wL: 1, hL: 1, ax: 1 / 2, ay: 1 } : null);
    const painter = plan.paintedAs(lords.LORD_FORM, lords.lordPainter(lords.lordBody(lord.id, lord.part, lord.land), book));
    /** What his painter laid in the picture under way; null: it was not handed him. */
    let laid = null;
    world.register('enemy', lord.id, lords.LORD_FORM, (item, sink) => {
      const names = [];
      painter(item, { ...sink, picture: (name) => { names.push(name); } });
      laid = { key: keyOf(lord.part, names), said: `${item.state ?? (item.deadAt !== undefined ? 'dead' : 'none')}/${typeof item.picture === 'number' ? Math.floor(item.picture) : 1}` };
    });

    const modules = sim.buildModules();
    const first = sim.firstRideStart();
    const run = sim.createSim({ ...first, level, view: sim.viewOf(size.width / size.height), keptAlive: true }, of.seed, pageRowOf(of.window), modules);
    const here = (state) => state.enemies.some((e) => !e.gone && e.body === lord.id && e.form === lords.LORD_FORM);
    const most = Math.ceil(of.mostS * hz);
    const t0 = Date.now();
    while (run.state.run.end === null && !here(run.state)) {
      if (run.state.clock.tick >= most) throw new Error(`keys laid: he has not entered ${level} after ${of.mostS} s of the rules' clock (seed ${of.seed})`);
      run.step(inputsOf(WAY_TO_ENTRY, run.state, steering));
    }
    if (run.state.run.end !== null) throw new Error(`keys laid: the run of ${level} ended before he entered (seed ${of.seed}): ${JSON.stringify(run.state.run.end)}`);
    const entryTick = run.state.clock.tick;
    const entry = structuredClone(run.state);
    say(`keys laid: ${lord.part} enters ${level} at tick ${entryTick} (seed ${of.seed}, window ${of.window}); ridden to it in ${Math.round((Date.now() - t0) / 1000)} s`);

    const rides = [];
    for (const way of of.ways) {
      const t1 = Date.now();
      const s = sim.resumeSim(structuredClone(entry), modules);
      const scene = scenes.createLevelScene();
      scene.resize(size.width, size.height);
      const count = tally();
      let ended = '';
      for (;;) {
        if (s.state.run.end !== null) { ended = `the run ended (${s.state.run.end.route ?? 'no route said'}) at tick ${s.state.run.end.tick ?? s.state.clock.tick}`; break; }
        if (s.state.clock.tick - entryTick >= most) { ended = `the tool's own stop, ${of.mostS} s of the rules' clock after his entry: he still stood`; break; }
        const report = s.step(inputsOf(way, s.state, steering));
        scene.tick(s.state, report.events);
        if (!report.worldTick) continue;
        laid = null;
        scene.draw(s.state, 0);
        if (laid === null) count.unseen(); else count.note(s.state.clock.tick - entryTick, laid.key, laid.said);
      }
      const done = count.done();
      rides.push({ way, ended, ticks: s.state.clock.tick - entryTick, ...done });
      say(`keys laid: ride "${way}": ${s.state.clock.tick - entryTick} ticks, ${Object.keys(done.keys).length} keys, ${Math.round((Date.now() - t1) / 1000)} s; ${ended}`);
    }
    world.unregister('enemy', lord.id, lords.LORD_FORM);
    return recordOf({ part: lord.part, look: lord.id, level, seed: of.seed, window: of.window, dataSet: dataSetNow(), entryTick, keys, rides });
  } finally { await ts.close(); }
}

async function main() {
  const a = args();
  const seed = typeof a.seed === 'string' ? Number(a.seed) : 1;
  const ways = typeof a.ways === 'string' ? a.ways.split(',') : Object.keys(WAYS);
  const mostS = typeof a['most-s'] === 'string' ? Number(a['most-s']) : MOST_S;
  if (!Number.isInteger(seed) || !(mostS > 0)) { console.error('keys laid: --seed is a whole number and --most-s is more than 0'); process.exit(2); }
  let record;
  try {
    record = await ride({ part: typeof a.part === 'string' ? a.part : undefined, seed, window: typeof a.window === 'string' ? a.window : 'wide', ways, mostS, say: (l) => console.log(l) });
  } catch (e) { console.error(String(e instanceof Error ? e.message : e)); process.exit(2); }
  for (const l of linesOf(record)) console.log(l);
  const kept = `${KEPT_DIR}/${record.part}.json`;
  if (a.check) {
    if (!existsSync(at(kept))) { console.error(`keys laid: no record is kept at ${kept}: --write makes it`); process.exit(1); }
    const differ = recordsDiffer(JSON.parse(readFileSync(at(kept), 'utf8')), record);
    for (const d of differ) console.error(`keys laid: ${d}`);
    console.log(differ.length === 0 ? `keys laid: PASS: the ride gave the kept record again (${kept})` : `keys laid: FAIL: the ride and the kept record part ways in ${differ.length} lines (${kept}); --write keeps the new one`);
    process.exit(differ.length === 0 ? 0 : 1);
  }
  const out = a.write ? kept : `${OUT_DIR}/${record.part}.json`;
  mkdirSync(dirname(at(out)), { recursive: true });
  writeFileSync(at(out), `${JSON.stringify(record, null, 1)}\n`);
  console.log(`keys laid: written ${out}`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
