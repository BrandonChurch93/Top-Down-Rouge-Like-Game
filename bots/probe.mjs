// The probe's command (the lead's mail of Dec 3, 2026, 12:27 AM MT, RIDERS H2; work/PHASE-2-MAP.md, the row H2):
//
//   npm run probe                                   every level of the data, in every judged window
//   node bots/probe.mjs [--levels LA1.1,LA1.2 | --land N] [--windows wide,ipad] [--rider none|expected|all] [--seeds N] [--out FILE] [--jobs N]
//
// It rides each level to its end or to its throw and goes on after a throw; it prints one line a level with
// the end or the throw's words, file and line, the highest count of enemies alive beside the caps (M6) and
// the count of every sound cue fired (M10), and writes the record the Phase 2 gate reads
// (out/work/bots/probe.json; tools/GATE-2.md). The whole probe also writes its table to bots/out/probe.md.
//
// The rides are ridden side by side by as many commands as the machine has cores (--jobs N for another count;
// --jobs 1 rides them all here). Each ride is its own run from its own seed, so the table is the same for every
// count: tests/bots/probe.test.ts holds it, and the count reaches neither a rule nor a pixel.
//
// It exits 0 when every level reached an end in every ride, else 1: a level that throws is the probe's red.
// The wall time printed at the end is read here, outside the rules, and reaches neither a rule nor a pixel
// nor the table.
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
 * The sound cues, through the sound owner's one function (the owner's mail of Dec 3, 2026, 12:53 AM MT):
 * `SoundCounter` of src/sound/count.ts, fed every event from the first, with `CUES_OF_TODAY` for the cues the
 * rules can fire. On a tree that does not hold it yet, Phase 1's table (src/sound/cues.ts, cueOf) stands in.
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
      from: `src/sound/count.ts, SoundCounter (last commit ${gitWord('log', '-1', '--format=%h', '--', 'src/sound')}), with CUES_OF_TODAY of src/sound/pairing.ts; the list is cueOrder of src/data/sound.json`,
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
const shareFile = (part) => `out/work/bots/probe-share-${part.index}-of-${part.of}.json`;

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
  const probe = await ts.load('bots/probe-rides.ts');
  const sim = await ts.load('src/sim/index.ts');
  const words = process.argv.slice(2);
  const args = probe.parseProbeArgs(words);
  const whole = args.levels === null && args.windows === null && args.seeds === 1 && args.rider === probe.PROBE_RIDER;
  if (whole && args.out === null) args.out = probe.PROBE_TABLE;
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
    familyOf: (name, size) => rule.layoutWindow(rule.referenceWindow(name, size)).family,
    from: `src/ui/window-rule.ts l.${lineOf('src/ui/window-rule.ts', 'export function layoutWindow')}, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts, hudTopShareOf, at Text ${textPct}%`,
  };
  // The commit and the tree are read once, before the first ride: the table's head and the record name the same one.
  const made = { commit: gitWord('rev-parse', 'HEAD'), tree: gitWord('rev-parse', 'HEAD^{tree}') };
  const options = { buildCommit: gitWord('rev-parse', '--short', 'HEAD'), rules: rulesOf(sim.MODULE_NAMES), windowRule, cues: await cueMap(ts) };
  const plan = probe.probePlan(args, sim, io, options);
  if (args.part !== null) {
    // One share, for the command that started this one: its rides to a file, and no table.
    io.write(shareFile(args.part), `${JSON.stringify(probe.probeRides(plan, args.part, io))}\n`);
  } else {
    // PICK (no line of the plan; the lead's mail asks one command): as many commands side by side as the machine has cores, and never more than rides.
    const jobs = Math.max(1, Math.min(args.jobs ?? os.availableParallelism(), plan.todo.length));
    let rides;
    if (jobs === 1) rides = probe.probeRides(plan, null, io);
    else {
      const own = words.filter((word, i) => word !== '--jobs' && words[i - 1] !== '--jobs');
      const parts = Array.from({ length: jobs }, (_, index) => ({ index, of: jobs }));
      for (const part of parts) fs.rmSync(path.join(ROOT, shareFile(part)), { force: true });
      process.stderr.write(`${plan.todo.length} rides, ${jobs} commands side by side.\n`);
      const exits = await Promise.all(parts.map((part) => startShare(own, part)));
      const failed = parts.filter((_, i) => exits[i] !== 0);
      if (failed.length > 0) throw new Error(`The probe's share ${failed.map((p) => `${p.index}/${p.of}`).join(', ')} did not end well: no table is made.`);
      rides = probe.gatherRides(plan, parts.map((part) => JSON.parse(io.read(shareFile(part)))));
      for (const part of parts) fs.rmSync(path.join(ROOT, shareFile(part)), { force: true });
    }
    const result = probe.probeResult(plan, rides, args, sim, io, options);
    const seconds = Number(process.hrtime.bigint() - began) / 1e9;
    process.stdout.write(result.text);
    // PICK (the gate reads one record): a probe of a part of the levels writes its record beside the whole one's, not over it.
    const recordFile = whole ? probe.PROBE_RECORD : probe.PROBE_RECORD.replace(/\.json$/, '-part.json');
    io.write(recordFile, probe.probeRecordOf(result, { ...made, dataHash: sim.buildData().hash, table: args.out }));
    process.stderr.write(`${result.rides.length} rides in ${seconds.toFixed(1)} s of wall time, ${jobs} side by side.\n`);
    const pass = result.levelsEnded === result.levels.length;
    process.stdout.write(`probe: ${pass ? 'PASS' : 'FAIL'}  ${result.levelsEnded} of ${result.levels.length} levels reached an end in every ride; ${result.thrown} of ${result.rides.length} rides threw; record: ${recordFile}${args.out === null ? '' : `; table: ${args.out}`}\n`);
    if (!pass) code = 1;
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  code = 1;
} finally {
  await ts.close();
}
process.exit(code);
