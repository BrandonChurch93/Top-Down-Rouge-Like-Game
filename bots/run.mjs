// The riders' command (kit/07-QUALITY-BAR.md, M5; work/PHASE-1-MAP.md, 5.4):
//
//   node bots/run.mjs --level LA1.1 --seeds N [--rider none|expected|all] [--model-way] [--out FILE]
//   node bots/run.mjs --record replays      the committed replays alone, recorded again on this tree
//
// It plays every seed of each rider to an end through the loop of the rules, writes each run's replay file
// under out/work/bots/ and prints the table. It fails (exit 1) only when a run did not reach an end without
// error; a row that reads not met is no failed check. The wall time printed at the end is read here, outside
// the rules, and reaches neither a rule nor a pixel nor the table.
import { execFileSync } from 'node:child_process';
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

/** Which main this tree holds and the last commit of each module of the rules, read from git: '' when git does not say. */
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
    from: `src/ui/hud-top.ts hudTopShareOf at Text ${textPct}%, last commit ${lastCommit('src/ui/hud-top.ts')}`,
  };
  const result = record === null
    ? bots.runCommand(args, sim, io, commit(), rulesOf(sim.MODULE_NAMES), strip)
    : bots.recordCommand(record.replace(/\/+$/, ''), sim, io, commit(), rulesOf(sim.MODULE_NAMES), strip);
  const seconds = Number(process.hrtime.bigint() - began) / 1e9;
  process.stdout.write(result.text);
  process.stderr.write(`${result.runs} runs in ${seconds.toFixed(1)} s of wall time: ${(seconds / result.runs).toFixed(2)} s a run. Replay files under ${record === null ? `${bots.REPLAY_FOLDER}/${args.level}` : record}/.\n`);
  if (result.failures.length > 0) {
    process.stderr.write(record === null
      ? `FAILED: ${result.failures.length} of ${result.runs} runs did not reach an end without error.\n`
      : `FAILED: ${result.failures.length} of the replays' lines are not whole (see above).\n`);
    code = 1;
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  code = 1;
} finally {
  await ts.close();
}
process.exit(code);
