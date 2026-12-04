// The command of the ride of the levels (the lead's mails of Dec 3, 2026, 12:27 AM MT, RIDERS H2, and 1:28 AM MT,
// BUILD-19; work/PHASE-2-MAP.md, the row H2):
//
//   npm run levels                                  every level of the data, in every judged window
//   node bots/levels.mjs [--levels LA1.1,LA1.2 | --land N] [--windows wide,ipad] [--rider none|expected|all|kept-alive] [--seeds N] [--out FILE] [--jobs N]
//   node bots/levels.mjs --holds status             the riders' second table (bots/held.ts): each weapon that lays a status, held, on eight levels
//   node bots/levels.mjs --holds iron_snares,longbow [--levels ...] [--windows ...] [--seeds N]
//
// It rides each level to its end or to its throw by the test rider the ride keeps alive, and goes on after a
// throw; it prints one line a level (the end, the ticks, the waves, elites, giants, bosses and lord met, the
// throws with their file and line and whose they are, the sound events fired), the highest count of enemies
// alive beside the caps (M6) and the count of every sound cue fired (M10), and writes the record the Phase 2
// gate reads (out/work/bots/levels.json; tools/GATE-2.md). The whole ride also writes its table to
// bots/out/levels.md, which is committed and made again when the data moves.
//
// The rides are ridden side by side by as many commands as the machine has cores (--jobs N for another count;
// --jobs 1 rides them all here). Each ride is its own run from its own seed, so the table is the same for every
// count: tests/bots/levels.test.ts holds it, and the count reaches neither a rule nor a pixel.
//
// With --holds the rider holds a weapon from the first hand (the level lends it; he takes its card and its
// recipe's relic whenever offered), the table is the second one (what each weapon laid on which state of a
// body, and whether each ride reached the level's own end) and the record is out/work/bots/held.json; the
// whole second ride (--holds status and no other word of choice) also writes bots/out/held.md. It exits 0
// when every ride held its weapon and reached the level's own end.
//
// It exits 0 when every level reached its own end in every ride and no sound cue fired that the list does not
// name; else 1. The wall time printed at the end is read here, outside the rules, and reaches neither a rule
// nor a pixel nor the table.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openTs } from '../tools/load-ts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** One word of git, or '' when git does not say. */
function gitWord(...words) {
  try {
    return execFileSync('git', words, { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

/** Which main this tree holds and the last commit of each module of the rules: '' when git does not say. */
function rulesOf(names) {
  const main = gitWord('merge-base', 'HEAD', 'origin/main').slice(0, 8);
  if (main === '') return '';
  return `The tree holds main ${main}; the last commit of each module: ${names.map((name) => `${name} ${gitWord('log', '-1', '--format=%h', '--', `src/sim/${name}`)}`).join(', ')}.`;
}

/** The line of a file that begins with these words, from 1; '?' when none does. */
function lineOf(file, words) {
  const at = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n').findIndex((l) => l.startsWith(words));
  return at < 0 ? '?' : at + 1;
}

const has = (file) => fs.existsSync(path.join(ROOT, file));

/**
 * The sound cues, through the sound owner's one function (the owner's mails of Dec 3, 2026, 12:53 AM and
 * 1:35 AM MT): `SoundCounter` of src/sound/count.ts, one for each ride, fed every event from the first, with
 * `CUES_OF_TODAY` for the cues the rules can fire and the owner's `reachOf` for the cues not reached and the
 * cues fired outside the list. On a tree that does not hold it, Phase 1's table (src/sound/cues.ts, cueOf)
 * stands in.
 */
async function cueMap(ts) {
  const list = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/data/sound.json'), 'utf8')).cueOrder;
  if (has('src/sound/count.ts')) {
    const sound = await ts.load('src/sound/index.ts');
    return {
      open: (start) => {
        const counter = new sound.SoundCounter(start);
        return { begin: () => counter.begin(), event: (event) => counter.event(event) };
      },
      reachable: sound.CUES_OF_TODAY,
      list,
      ...(typeof sound.reachOf === 'function' ? { reach: (counts) => sound.reachOf(counts) } : {}),
      from: `src/sound/count.ts, SoundCounter and reachOf (last commit ${gitWord('log', '-1', '--format=%h', '--', 'src/sound')}), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json`,
    };
  }
  const cues = await ts.load('src/sound/cues.ts');
  return {
    open: () => ({
      begin: () => [],
      event: (event) => {
        const cue = cues.cueOf(event);
        return cue === null ? [] : [cue];
      },
    }),
    list,
    from: `src/sound/cues.ts l.${lineOf('src/sound/cues.ts', 'export function cueOf')}, cueOf, Phase 1's table (a stand-in: this tree holds no src/sound/count.ts); the list is cueOrder of src/data/sound.json`,
  };
}

/** The file a share of the rides is written to, for the command that started it. */
const shareFile = (part) => `out/work/bots/levels-share-${part.index}-of-${part.of}.json`;

/** Start one command for a share of the rides; resolves with its exit code. */
function startShare(words, part) {
  return new Promise((resolve) => {
    const child = spawn(process.execPath, [fileURLToPath(import.meta.url), ...words, '--part', `${part.index}/${part.of}`], { cwd: ROOT, stdio: ['ignore', 'ignore', 'pipe'] });
    // The loader's own word that its port is taken (several loaders side by side; none serves a page) is left out; every other line is passed on.
    let rest = '';
    child.stderr.setEncoding('utf8');
    child.stderr.on('data', (text) => {
      const lines = (rest + text).split('\n');
      rest = lines.pop() ?? '';
      for (const line of lines) if (!/WebSocket server error: Port \d+ is already in use/.test(line)) process.stderr.write(`share ${part.index}/${part.of}: ${line}\n`);
    });
    child.on('exit', (exit) => resolve(exit ?? 1));
    child.on('error', () => resolve(1));
  });
}

const ts = await openTs();
let code = 0;
try {
  const levels = await ts.load('bots/levels-ride.ts');
  const held = await ts.load('bots/held.ts');
  const sim = await ts.load('src/sim/index.ts');
  const words = process.argv.slice(2);
  const args = levels.parseLevelsArgs(words);
  const second = args.holds !== null;
  const whole = args.levels === null && args.windows === null && args.seeds === 1 && args.rider === levels.LEVELS_RIDER && (!second || (args.holds.length === 1 && args.holds[0] === held.HOLDS_STATUS));
  if (whole && args.out === null) args.out = second ? held.HELD_TABLE : levels.LEVELS_TABLE;
  const began = process.hrtime.bigint();
  const io = {
    read: (file) => fs.readFileSync(path.join(ROOT, file), 'utf8'),
    write: (file, text) => {
      const full = path.join(ROOT, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, text);
    },
    progress: (done, total, ride) => {
      if (args.part !== null) return;
      const said = ride.end ? `${ride.end.route} at ${Math.round(ride.waveS)} s` : `THROWS: ${ride.thrown.message.slice(0, 90)}`;
      if (process.stderr.isTTY) process.stderr.write(`\r${done} of ${total}  ${ride.level} ${ride.window}: ${said}\x1b[K${done === total ? '\n' : ''}`);
      else if (done === total || done % 40 === 0) process.stderr.write(`rides played: ${done} of ${total}\n`);
    },
  };
  // The window rule of the app (src/ui/): the top HUD strip at the first Text size, and the family of a window.
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const rule = await ts.load('src/ui/window-rule.ts');
  const textPct = rule.textScales()[0] * 100;
  const windowRule = {
    shareOf: (name, size) => hudTop.hudTopShareOf(rule.referenceWindow(name, size), textPct),
    // The window's whole view by the app's one call (windowView: the ground, the strip of the kind of bar, the HUD's parts over the field).
    viewOf: (name, size, data, kind) => {
      const win = rule.referenceWindow(name, size);
      return hudTop.windowView(win, rule.layoutWindow(win), data, textPct, kind);
    },
    // The app's rule of the bar's view, the one its step() calls: a ride holds the view the app tells (bots/bar-view.ts).
    bar: hudTop,
    familyOf: (name, size) => rule.layoutWindow(rule.referenceWindow(name, size)).family,
    from: `src/ui/window-rule.ts l.${lineOf('src/ui/window-rule.ts', 'export function layoutWindow')}, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text ${textPct}%; a ride is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it)`,
  };
  // The commit and the tree are read once, before the first ride: the table's head and the record name the same one.
  const made = { commit: gitWord('rev-parse', 'HEAD'), tree: gitWord('rev-parse', 'HEAD^{tree}'), srcTree: gitWord('rev-parse', 'HEAD:src') };
  const options = { buildCommit: gitWord('rev-parse', '--short', 'HEAD'), rules: rulesOf(sim.MODULE_NAMES), windowRule, cues: await cueMap(ts) };
  const plan = second ? held.heldPlan(args, sim, io, options) : levels.levelsPlan(args, sim, io, options);
  if (args.part !== null) {
    // One share, for the command that started this one: its rides to a file, and no table.
    io.write(shareFile(args.part), `${JSON.stringify(levels.levelRides(plan, args.part, io))}\n`);
  } else {
    // PICK (no line of the plan; the lead's mail asks one command): as many commands side by side as the machine has cores, and never more than rides.
    const jobs = Math.max(1, Math.min(args.jobs ?? os.availableParallelism(), plan.todo.length));
    let rides;
    if (jobs === 1) rides = levels.levelRides(plan, null, io);
    else {
      const own = words.filter((word, i) => word !== '--jobs' && words[i - 1] !== '--jobs');
      const parts = Array.from({ length: jobs }, (_, index) => ({ index, of: jobs }));
      for (const part of parts) fs.rmSync(path.join(ROOT, shareFile(part)), { force: true });
      process.stderr.write(`${plan.todo.length} rides, ${jobs} commands side by side.\n`);
      const exits = await Promise.all(parts.map((part) => startShare(own, part)));
      const failed = parts.filter((_, i) => exits[i] !== 0);
      if (failed.length > 0) throw new Error(`The share ${failed.map((p) => `${p.index}/${p.of}`).join(', ')} did not end well: no table is made.`);
      rides = levels.gatherRides(plan, parts.map((part) => JSON.parse(io.read(shareFile(part)))));
      for (const part of parts) fs.rmSync(path.join(ROOT, shareFile(part)), { force: true });
    }
    const seconds = () => (Number(process.hrtime.bigint() - began) / 1e9).toFixed(1);
    if (second) {
      // The second table: its own text and its own record, beside the first one's.
      const result = held.heldResult(plan, rides, args, io, options);
      process.stdout.write(result.text);
      const recordFile = whole ? held.HELD_RECORD : held.HELD_RECORD.replace(/\.json$/, '-part.json');
      io.write(recordFile, held.heldRecordOf(result, plan, { ...made, dataHash: sim.buildData().hash, table: args.out }));
      process.stderr.write(`${result.rides.length} rides in ${seconds()} s of wall time, ${jobs} side by side.\n`);
      const well = result.rides.filter(held.heldWell).length;
      process.stdout.write(`held: ${result.pass ? 'PASS' : 'FAIL'}  ${well} of ${result.rides.length} rides held their weapon and reached the level's own end; record: ${recordFile}${args.out === null ? '' : `; table: ${args.out}`}\n`);
      if (!result.pass) code = 1;
    } else {
    const result = levels.levelsResult(plan, rides, args, sim, io, options);
    process.stdout.write(result.text);
    // PICK (the gate reads one record): a ride of a part of the levels writes its record beside the whole one's, not over it.
    const recordFile = whole ? levels.LEVELS_RECORD : levels.LEVELS_RECORD.replace(/\.json$/, '-part.json');
    io.write(recordFile, levels.levelsRecordOf(result, { ...made, dataHash: sim.buildData().hash, table: args.out, cuesRead: options.cues !== undefined }));
    process.stderr.write(`${result.rides.length} rides in ${seconds()} s of wall time, ${jobs} side by side.\n`);
    const pass = result.pass;
    process.stdout.write(`levels: ${pass ? 'PASS' : 'FAIL'}  ${result.levelsEnded} of ${result.levels.length} levels reached their own end in every ride; ${result.thrown} of ${result.rides.length} rides threw; ${result.cuesOutside.length} sound cues fired that the list does not name; record: ${recordFile}${args.out === null ? '' : `; table: ${args.out}`}\n`);
    if (!pass) code = 1;
    }
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  code = 1;
} finally {
  await ts.close();
}
process.exit(code);
