// The command of the measure of the knight who never moves (bots/stand-ride.ts; the lead's order of Dec 6, 2026,
// 7:54 AM MT):
//
//   node bots/stand.mjs                          level 1 of land 1, the seeds of the riders' gate, both ways
//   node bots/stand.mjs [--level LA1.1] [--seeds N] [--ways still,circle] [--out FILE]
//
// It rides the knight who sends no steering, and the knight on one slow circle, in every window of
// config/showcase.json at the data's start of the field's view and at the widest a ride may carry, prints the
// table and writes every ride to out/work/bots/stand/stand.json, which is never committed. It is a measure: it
// words no gate and exits 0 when every ride was ridden. The wall time printed at the end is read here, outside
// the rules, and reaches neither a rule nor a pixel nor the table.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openTs } from '../tools/load-ts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const RECORD = 'out/work/bots/stand/stand.json';

/** One word of git, or '' when git does not say. */
function gitWord(...words) {
  try {
    return execFileSync('git', words, { cwd: ROOT, encoding: 'utf8' }).trim();
  } catch {
    return '';
  }
}

const ts = await openTs();
let code = 0;
try {
  const stand = await ts.load('bots/stand-ride.ts');
  const sim = await ts.load('src/sim/index.ts');
  const args = stand.parseStandArgs(process.argv.slice(2));
  const began = process.hrtime.bigint();
  const io = {
    read: (file) => fs.readFileSync(path.join(ROOT, file), 'utf8'),
    write: (file, text) => {
      const full = path.join(ROOT, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, text);
    },
  };
  // The window rule of the app (src/ui/): the top HUD strip at the first Text size, the view the app hands the rules and the bar's rule.
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const rule = await ts.load('src/ui/window-rule.ts');
  const textPct = rule.textScales()[0] * 100;
  const windowRule = {
    shareOf: (name, size) => hudTop.hudTopShareOf(rule.referenceWindow(name, size), textPct),
    viewOf: (name, size, data, kind) => {
      const win = rule.referenceWindow(name, size);
      return hudTop.windowView(win, rule.layoutWindow(win), data, textPct, kind);
    },
    bar: hudTop,
    familyOf: (name, size) => rule.layoutWindow(rule.referenceWindow(name, size)).family,
    from: `src/ui/window-rule.ts, layoutWindow, on the reference window of each shape; the top HUD strip of src/ui/hud-top.ts at Text ${textPct}%`,
  };
  const made = { commit: gitWord('rev-parse', 'HEAD'), tree: gitWord('rev-parse', 'HEAD^{tree}'), dataHash: sim.buildData().hash };
  const result = stand.standCommand(args, sim, io, gitWord('rev-parse', '--short', 'HEAD'), windowRule);
  process.stdout.write(result.text);
  io.write(RECORD, `${JSON.stringify({ ...made, level: args.level, seeds: args.seeds, ways: args.ways, table: args.out, rides: result.rides })}\n`);
  const seconds = (Number(process.hrtime.bigint() - began) / 1e9).toFixed(1);
  process.stderr.write(`${result.rides.length} rides in ${seconds} s of wall time; record: ${RECORD}${args.out === null ? '' : `; table: ${args.out}`}\n`);
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  code = 1;
} finally {
  await ts.close();
}
process.exit(code);
