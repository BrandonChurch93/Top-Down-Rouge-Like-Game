// The riders' command (kit/07-QUALITY-BAR.md, M5; work/PHASE-1-MAP.md, 5.4):
//
//   node bots/run.mjs [--level LA1.1 --seeds N] [--rider none|expected|all] [--model-way] [--unlock ITEM] [--out FILE] [--check]
//   node bots/run.mjs --check               the gate's ride (LA1.1, 20 seeds, the three riders) against the committed table
//   node bots/run.mjs --record replays      the committed replays alone, recorded again on this tree
//
// The gate's ride (no --level, --seeds, --rider or --model-way: what `npm run bots` runs) also prints M10 under
// the table: the count of every sound event over the rides of the levels, read from the record of
// `node bots/levels.mjs`; when that record is not of this tree's src/ it rides the levels first. It fails on a
// sound event the list does not name.
//
// It plays every seed of each rider to an end through the loop of the rules, writes each run's replay file
// under out/work/bots/ and prints the table. It fails (exit 1) only when a run did not reach an end without
// error; a row that reads not met is no failed check. The wall time printed at the end is read here, outside
// the rules, and reaches neither a rule nor a pixel nor the table.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openTs } from '../tools/load-ts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

function commit() {
  try {
    return execFileSync('git', ['rev-parse', '--short', 'HEAD'], { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

/** PICK (no line of the plan): the table's head line is read from git. Which main this tree holds and the last commit of each module of the rules: '' when git does not say. */
function rulesOf(names) {
  const git = (...words) => execFileSync('git', words, { cwd: ROOT, encoding: 'utf8' }).trim();
  try {
    const main = git('merge-base', 'HEAD', 'origin/main').slice(0, 8);
    const modules = names.map((name) => `${name} ${git('log', '-1', '--format=%h', '--', `src/sim/${name}`)}`).join(', ');
    return `The tree holds main ${main}; the last commit of each module: ${modules}.`;
  } catch {
    return '';
  }
}

/** One word of git, or '' when git does not say. */
function gitWord(...words) {
  try {
    return execFileSync('git', words, { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

/** The line of a file that begins with these words, from 1; '?' when none does. */
function lineOf(file, words) {
  const at = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n').findIndex((l) => l.startsWith(words));
  return at < 0 ? '?' : at + 1;
}

function lastCommit(file) {
  try {
    return execFileSync('git', ['log', '-1', '--format=%h', '--', file], { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return 'not said by git';
  }
}

const ts = await openTs();
let code = 0;
try {
  const bots = await ts.load('bots/index.ts');
  const sim = await ts.load('src/sim/index.ts');
  // `--record FOLDER`: the committed replays of FOLDER/README.md alone, recorded again (bots/record.ts).
  const words = process.argv.slice(2);
  const record = words[0] === '--record' && words.length === 2 ? words[1] : null;
  const args = record === null ? bots.parseArgs(words) : null;
  // PICK (the gate's ruling does not say): the folder of this level's rides is emptied first: the gate plays again every replay it finds there (M5),
  // and a file of an earlier run, of other rules, would be read as one of this run.
  if (record === null) fs.rmSync(path.join(ROOT, bots.REPLAY_FOLDER, args.level), { recursive: true, force: true });
  const began = process.hrtime.bigint();
  const io = {
    read: (file) => fs.readFileSync(path.join(ROOT, file), 'utf8'),
    write: (file, text) => {
      const full = path.join(ROOT, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, text);
    },
    progress: (done, total) => {
      if (process.stderr.isTTY || done === total || done % 20 === 0) process.stderr.write(`\rruns played: ${done} of ${total}${done === total ? '\n' : ''}`);
    },
  };
  // The top HUD strip from the app's own pure function (work/CAMERA.md, G and H), at the first Text size.
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const windowRule = await ts.load('src/ui/window-rule.ts');
  const textPct = windowRule.textScales()[0] * 100;
  const strip = {
    shareOf: (name, size) => hudTop.hudTopShareOf(windowRule.referenceWindow(name, size), textPct),
    // The window's whole view by the app's one call (windowView: the ground, the strip of the kind of bar, the HUD's parts over the field).
    viewOf: (name, size, data, kind) => {
      const win = windowRule.referenceWindow(name, size);
      return hudTop.windowView(win, windowRule.layoutWindow(win), data, textPct, kind);
    },
    // The app's rule of the bar's view, the one its step() calls: a ride holds the view the app tells (bots/bar-view.ts).
    bar: hudTop,
    from: `src/ui/hud-top.ts l.${lineOf('src/ui/hud-top.ts', 'export const hudTopShareOf')}, hudTopShareOf, the block composed with the boss's bar, at Text ${textPct}%, last commit ${lastCommit('src/ui/hud-top.ts')}; a run is told the strip of the bar ahead by barOwedNow of the same file, as the app's step() tells it, and every view is the app's whole one (windowView of the same file: the HUD's parts over the field with it)`,
  };
  const result = record === null
    ? bots.runCommand(args, sim, io, commit(), rulesOf(sim.MODULE_NAMES), strip)
    : bots.recordCommand(record.replace(/\/+$/, ''), sim, io, commit(), rulesOf(sim.MODULE_NAMES), strip);
  const seconds = Number(process.hrtime.bigint() - began) / 1e9;
  process.stdout.write(result.text);
  // M10 under the gate's ride (the lead's mail of Dec 3, 2026, 1:28 AM MT, order 2), from the record of the levels' ride.
  // PICK (the mail says `npm run bots` prints it, not which rides of this command do): the gate's ride alone
  // prints it; a ride of one rider, of a few seeds or of another level is a trial and does not ride 80 levels.
  let sound = null;
  if (record === null && !words.some((word) => ['--level', '--seeds', '--rider', '--model-way', '--unlock'].includes(word))) {
    const srcTree = gitWord('rev-parse', 'HEAD:src');
    const readRecord = () => {
      try {
        return bots.soundRecordOf(io.read(bots.LEVELS_RECORD));
      } catch {
        return null;
      }
    };
    let levelsRecord = readRecord();
    if (!bots.soundRecordFresh(levelsRecord, srcTree)) {
      process.stderr.write(`${bots.LEVELS_RECORD} is not of this tree's src/: the levels are ridden first (node bots/levels.mjs).\n`);
      // Its exit is not read: it is 1 while a level is not built, which is no failure of M10; the record says what M10 needs.
      spawnSync(process.execPath, [path.join(ROOT, 'bots/levels.mjs')], { cwd: ROOT, stdio: ['ignore', 'ignore', 'inherit'] });
      levelsRecord = readRecord();
    }
    sound = bots.soundSaid(bots.soundRecordFresh(levelsRecord, srcTree) ? levelsRecord : null);
    process.stdout.write(sound.text);
  }
  let last = '';
  if (record === null) {
    // The record the gate reads (machine check M5), and with --check the table against the committed one.
    const table = bots.tablePath(args.level);
    const recordFile = bots.runRecordPath(args.level);
    // A ride of --unlock is no ride of the gate (bots/command.ts, Args.unlock): it writes no record for M5 to read.
    const gateCanRead = !args.unlock;
    if (gateCanRead) io.write(recordFile, bots.runRecordOf(result, { commit: gitWord('rev-parse', 'HEAD'), tree: gitWord('rev-parse', 'HEAD^{tree}'), dataHash: sim.buildData().hash, table }));
    const ends = result.rides.filter((r) => r.error === null).length;
    let pass = result.failures.length === 0;
    let said = `${ends} of ${result.rides.length} rides reached an end without error`;
    if (args.check) {
      let committed = null;
      try {
        committed = io.read(table);
      } catch {
        committed = null;
      }
      const diff = committed === null ? null : bots.tableDifference(result.text, committed);
      if (committed === null) {
        pass = false;
        said += `; there is no committed table ${table} to compare with`;
      } else if (diff) {
        pass = false;
        said += `; the table differs from ${table} at line ${diff.line}, commits apart: made "${diff.made.slice(0, 200)}" against committed "${diff.committed.slice(0, 200)}"`;
      } else said += `; the table equals ${table}, commits apart${bots.elitesApart(result.text, committed) ? ' and the section of the elites apart, which the committed table was made before' : ''}`;
    } else said += `; the table was not compared (no --check)`;
    if (sound !== null) {
      said += `; ${sound.last}`;
      if (!sound.pass) pass = false;
    }
    last = `bots: ${pass ? 'PASS' : 'FAIL'}  ${said}; ${gateCanRead ? `record: ${recordFile}` : `no record written: a ride of --unlock (${args.unlock.join(', ')}) is no ride of the gate`}\n`;
    if (!pass) code = 1;
  }
  process.stderr.write(`${result.runs} runs in ${seconds.toFixed(1)} s of wall time: ${(seconds / result.runs).toFixed(2)} s a run. Replay files under ${record === null ? `${bots.REPLAY_FOLDER}/${args.level}` : record}/.\n`);
  if (result.failures.length > 0) {
    process.stderr.write(record === null
      ? `FAILED: ${result.failures.length} of ${result.runs} runs did not reach an end without error.\n`
      : `FAILED: ${result.failures.length} of the replays' lines are not whole (see above).\n`);
    code = 1;
  }
  process.stdout.write(last);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  code = 1;
} finally {
  await ts.close();
}
process.exit(code);
