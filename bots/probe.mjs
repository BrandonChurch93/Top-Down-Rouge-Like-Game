// The probe's command (the lead's mail of Dec 3, 2026, 12:27 AM MT, RIDERS H2; work/PHASE-2-MAP.md, the row H2):
//
//   npm run probe                                   every level of the data, in every judged window
//   node bots/probe.mjs [--levels LA1.1,LA1.2 | --land N] [--windows wide,ipad] [--rider none|expected|all] [--seeds N] [--out FILE]
//
// It rides each level to its end or to its throw and goes on after a throw; it prints one line a level with
// the end or the throw's words, file and line, the highest count of enemies alive beside the caps (M6) and
// the count of every sound cue fired (M10), and writes the record the Phase 2 gate reads
// (out/work/bots/probe.json; tools/GATE-2.md). The whole probe also writes its table to bots/out/probe.md.
//
// It exits 0 when every level reached an end in every ride, else 1: a level that throws is the probe's red.
// The wall time printed at the end is read here, outside the rules, and reaches neither a rule nor a pixel
// nor the table.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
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

const ts = await openTs();
let code = 0;
try {
  const probe = await ts.load('bots/probe-rides.ts');
  const sim = await ts.load('src/sim/index.ts');
  const args = probe.parseProbeArgs(process.argv.slice(2));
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
      const said = ride.record ? `${ride.record.route} at ${Math.round(ride.waveS)} s` : `THROWS: ${ride.thrown.message.slice(0, 90)}`;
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
  const result = probe.probeCommand(args, sim, io, { buildCommit: gitWord('rev-parse', '--short', 'HEAD'), rules: rulesOf(sim.MODULE_NAMES), windowRule, cues: await cueMap(ts) });
  const seconds = Number(process.hrtime.bigint() - began) / 1e9;
  process.stdout.write(result.text);
  // PICK (the gate reads one record): a probe of a part of the levels writes its record beside the whole one's, not over it.
  const recordFile = whole ? probe.PROBE_RECORD : probe.PROBE_RECORD.replace(/\.json$/, '-part.json');
  io.write(recordFile, probe.probeRecordOf(result, { commit: gitWord('rev-parse', 'HEAD'), tree: gitWord('rev-parse', 'HEAD^{tree}'), dataHash: sim.buildData().hash, table: args.out }));
  process.stderr.write(`${result.rides.length} rides in ${seconds.toFixed(1)} s of wall time.\n`);
  const pass = result.levelsEnded === result.levels.length;
  process.stdout.write(`probe: ${pass ? 'PASS' : 'FAIL'}  ${result.levelsEnded} of ${result.levels.length} levels reached an end in every ride; ${result.thrown} of ${result.rides.length} rides threw; record: ${recordFile}${args.out === null ? '' : `; table: ${args.out}`}\n`);
  if (!pass) code = 1;
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  code = 1;
} finally {
  await ts.close();
}
process.exit(code);
