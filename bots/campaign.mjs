// The command of the campaign of the expected rider (the lead's mails of Dec 6, 2026, 1:50 AM and 2:27 AM MT;
// game-plan/BALANCE.md l.39):
//
//   node bots/campaign.mjs                       land 1 of the data, every level in order
//   node bots/campaign.mjs [--land N] [--to LA1.4] [--seeds N] [--jobs N] [--out FILE] [--keep YYYY-MM-DD]
//   node bots/campaign.mjs --land 2 --after bots/records/campaign-la1-<data>-<day>.json   land 2 come to with the
//                                                gold the riders' own campaign of land 1 banked (ownArrivalOf)
//
// It rides the levels of a land in order by the rider of bots/policy.ts; before every attempt the gold banked
// so far buys his ranks in the model's buy order (bots/campaign-ride.ts, bots/riders.ts). It prints the table and
// writes every ride to out/work/bots/campaign/campaign.json, which is never committed; --out writes the table
// to a file as well; --keep DAY writes the record under bots/records/ as well, by the land, the data set and
// that day (a record that may be committed, by the lead's ruling of Dec 7, 2026, 1:23 AM MT: no test and no
// code reads it). No replay is stored: a ride is made again from its seed, its level and the gold banked.
//
// The rides of an attempt are ridden side by side by as many commands as the machine has cores (--jobs N for
// another count; --jobs 1 rides them all here). Each ride is its own run from its own seed, so the table is the
// same for every count, and the count reaches neither a rule nor a pixel. It exits 0 when the campaign was
// ridden to its end, whatever the table says: the table words no gate. The wall time printed at the end is read
// here, outside the rules, and reaches neither a rule nor a pixel nor the table.
import { execFileSync, spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { openTs } from '../tools/load-ts.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');

/** How long a word of git may take, in ms: one of them asks the remote where main stands (bots/main-held.ts, FAR) and waits on the net; a word that takes longer says nothing. This command's own wait: it reaches neither a rule nor a pixel. */
const GIT_WAIT_MS = 30_000;

/** One word of git, or '' when git does not say. */
function gitWord(...words) {
  try {
    return execFileSync('git', words, { cwd: ROOT, encoding: 'utf8', timeout: GIT_WAIT_MS }).trim();
  } catch {
    return '';
  }
}

/** Start one command for a share of an attempt's rides; resolves with its exit code. */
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
  const bots = await ts.load('bots/campaign-ride.ts');
  const sim = await ts.load('src/sim/index.ts');
  const words = process.argv.slice(2);
  const args = bots.parseCampaignArgs(words);
  const began = process.hrtime.bigint();
  const seconds = () => (Number(process.hrtime.bigint() - began) / 1e9).toFixed(1);
  const io = {
    read: (file) => fs.readFileSync(path.join(ROOT, file), 'utf8'),
    write: (file, text) => {
      const full = path.join(ROOT, file);
      fs.mkdirSync(path.dirname(full), { recursive: true });
      fs.writeFileSync(full, text);
    },
  };
  // The top HUD strip from the app's own pure function, at the first Text size (as bots/run.mjs).
  const hudTop = await ts.load('src/ui/hud-top.ts');
  const windowRule = await ts.load('src/ui/window-rule.ts');
  const textPct = windowRule.textScales()[0] * 100;
  const strip = {
    shareOf: (name, size) => hudTop.hudTopShareOf(windowRule.referenceWindow(name, size), textPct),
    viewOf: (name, size, data, kind) => {
      const win = windowRule.referenceWindow(name, size);
      return hudTop.windowView(win, windowRule.layoutWindow(win), data, textPct, kind);
    },
    bar: hudTop,
    from: `src/ui/hud-top.ts, hudTopShareOf, at Text ${textPct}%`,
  };
  // The commit and the tree are read once, before the first ride: the table's head and the record name the same one.
  const made = { commit: gitWord('rev-parse', 'HEAD'), tree: gitWord('rev-parse', 'HEAD^{tree}') };
  const setup = bots.campaignSetup(args, sim, io, gitWord('rev-parse', '--short', 'HEAD'), strip);
  const shareFile = (part) => `${bots.CAMPAIGN_FOLDER}/share-${part.index}-of-${part.of}.json`;
  if (args.play !== null) {
    // One share of one attempt, for the command that started this one: its rides to a file, and no table.
    io.write(shareFile(args.part), `${JSON.stringify(bots.playAttempt(setup, args.play, args.part))}\n`);
  } else {
    // PICK (no line of the plan; as bots/levels.mjs): as many commands side by side as the machine has cores, and never more than an attempt's rides.
    const jobs = Math.max(1, Math.min(args.jobs ?? os.availableParallelism(), args.seeds));
    const own = words.filter((word, i) => !['--jobs', '--out', '--keep'].includes(word) && !['--jobs', '--out', '--keep'].includes(words[i - 1]));
    const parts = Array.from({ length: jobs }, (_, index) => ({ index, of: jobs }));
    const rideAttempt = async (ask) => {
      let rides;
      if (jobs === 1) rides = bots.playAttempt(setup, ask);
      else {
        for (const part of parts) fs.rmSync(path.join(ROOT, shareFile(part)), { force: true });
        const asked = [...own, '--play', ask.level, '--attempt', String(ask.attempt), '--banked', String(ask.banked), ...(ask.rodeBefore ? ['--rode-before'] : [])];
        const exits = await Promise.all(parts.map((part) => startShare(asked, part)));
        const failed = parts.filter((_, i) => exits[i] !== 0);
        if (failed.length > 0) throw new Error(`${ask.level}, attempt ${ask.attempt + 1}: the share ${failed.map((p) => `${p.index}/${p.of}`).join(', ')} did not end well: no table is made.`);
        rides = parts.flatMap((part) => JSON.parse(io.read(shareFile(part))));
        for (const part of parts) fs.rmSync(path.join(ROOT, shareFile(part)), { force: true });
      }
      process.stderr.write(`${ask.level}, attempt ${ask.attempt + 1}, ${Math.round(ask.banked)} gold banked before it: ${rides.filter((r) => r.cleared).length} of ${rides.length} rides cleared; ${seconds()} s of wall time so far.\n`);
      return rides;
    };
    process.stderr.write(`${setup.levels.length} levels, ${args.seeds} rides an attempt, ${jobs} commands side by side.\n`);
    const result = await bots.rideCampaign(setup, rideAttempt);
    const text = bots.campaignText(setup, result, (await ts.load('bots/main-held.ts')).rulesLine(gitWord, sim.MODULE_NAMES));
    process.stdout.write(text);
    if (args.out !== null) io.write(args.out, text);
    const record = bots.campaignRecordOf(setup, result, { ...made, table: args.out });
    io.write(bots.CAMPAIGN_RECORD, record);
    const kept = args.keep === null ? null : bots.keptRecordOf(setup.land, setup.data.hash, args.keep);
    if (kept !== null) io.write(kept, record);
    process.stderr.write(`The campaign in ${seconds()} s of wall time, ${jobs} side by side; record: ${bots.CAMPAIGN_RECORD}${kept === null ? '' : ` and ${kept}`}${args.out === null ? '' : `; table: ${args.out}`}\n`);
  }
} catch (error) {
  process.stderr.write(`${error instanceof Error ? error.message : String(error)}\n`);
  code = 1;
} finally {
  await ts.close();
}
process.exit(code);
