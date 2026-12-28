// npm run keep: copies named outputs from out/work/ to a tracked folder, with their record.
//   npm run keep -- --unit land-1 out/work/stills/a.png out/work/stills/b.png     to out/land-1/
//   npm run keep -- --deliver "out/work/status/<stamp>/Dusk Knight - Screenshot 01 - ... .png"   to deliver/
//   npm run keep -- --to out/phase0 out/work/hostcheck/hostcheck.json             to another folder of out/
//   --as "<file name>"   another name for the copy (one output only)
//   --replace            lay the copy over a kept file of the same name with other bytes
// A named output is a file, or a folder (every file in it). A path may be given from the repo's
// root or from out/work/. The record of an output is the file beside it with ".json" added
// (tools/still.mjs writes one); an output that carries none gets one made here, saying so.
// It refuses a file as large as repo.maxFileMb of the config, and anything that is not under
// out/work/. It prints what it copied, with sizes and sha256.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, posix, relative, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';
import { args, at, config, mt } from './lib.mjs';

// ---------------------------------------------------------------------------------------------
// Pure parts (tests/tools/keep.test.ts).

/**
 * Is a file as large as the config allows no committed file to be? repo.maxFileMb is in MiB
 * (config, repo.maxFileMbNote: GitHub warns above 50 MiB).
 * @param {number} bytes @param {number} maxFileMb
 */
export function tooLarge(bytes, maxFileMb) {
  return bytes >= maxFileMb * 2 ** 20;
}

/**
 * The tracked folder asked for, from the repo's root, with a slash at its end; throws with a plain
 * message when it is none of out/<unit>/, another folder of out/ (not out/work/), or deliver/.
 * @param {{ unit?: unknown, deliver?: unknown, to?: unknown }} a @param {any} cfg
 */
export function destinationOf(a, cfg) {
  const asked = [a.unit !== undefined, a.deliver !== undefined, a.to !== undefined].filter(Boolean).length;
  if (asked !== 1) throw new Error('say where to, once: --unit <id>, --deliver, or --to out/<folder>');
  const out = cfg.paths.out;
  if (a.deliver !== undefined) {
    if (a.deliver !== true) throw new Error('--deliver takes no value: name the outputs after it with --as or before it');
    return cfg.paths.deliver;
  }
  if (a.unit !== undefined) {
    if (typeof a.unit !== 'string' || !Object.hasOwn(cfg.units, a.unit)) throw new Error(`there is no unit "${a.unit}". The units are: ${Object.keys(cfg.units).join(', ')}.`);
    return `${out}${a.unit}/`;
  }
  if (typeof a.to !== 'string') throw new Error('--to takes a folder: out/<folder> or deliver');
  const to = posix.normalize(a.to.split(sep).join('/')).replace(/\/+$/, '') + '/';
  if (to === cfg.paths.deliver) return to;
  if (to.startsWith(out) && to !== out && !to.startsWith(cfg.paths.work) && !to.includes('..') && /^[^/]+\/$/.test(to.slice(out.length))) return to;
  throw new Error(`--to takes ${out}<folder> (not ${cfg.paths.work}) or ${cfg.paths.deliver.replace(/\/$/, '')}: "${a.to}" is neither`);
}

/**
 * A named output as a path from the repo's root, under out/work/; throws when it is not there.
 * @param {string} name @param {string} work the config's paths.work
 */
export function underWork(name, work) {
  const clean = posix.normalize(name.split(sep).join('/'));
  const parent = posix.dirname(work.replace(/\/$/, '')) + '/'; // out/
  const rel = clean.startsWith(work) ? clean : posix.normalize(posix.join(work, clean));
  if (!rel.startsWith(work) || rel === work || clean.startsWith('/') || clean.startsWith('..') || (clean.startsWith(parent) && !clean.startsWith(work)) || `${clean}/` === work) throw new Error(`"${name}" is not under ${work}: keep copies outputs of the commands only`);
  return rel;
}

/** Is this file the record of another named file (the file beside it with ".json" added)? */
export function isRecordOf(rel, all) {
  return rel.endsWith('.json') && all.has(rel.slice(0, -'.json'.length));
}

// ---------------------------------------------------------------------------------------------

const sha256 = (b) => createHash('sha256').update(b).digest('hex');
function git(...a) {
  const r = spawnSync('git', a, { cwd: at('.'), encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}
function filesOf(rel) {
  const p = at(rel);
  if (!existsSync(p)) throw new Error(`"${rel}" is not there`);
  if (!statSync(p).isDirectory()) return [rel];
  return readdirSync(p).sort().flatMap((n) => filesOf(`${rel}/${n}`));
}

function main() {
  const a = args();
  const cfg = config();
  const say = (s) => console.log(`keep: ${s}`);
  try {
    const dest = destinationOf(a, cfg);
    if (a._.length === 0) throw new Error('name at least one output of out/work/');
    if (a.as !== undefined && (typeof a.as !== 'string' || a.as.includes('/') || a.as.includes(sep))) throw new Error('--as takes a file name with no folder');
    const named = a._.map((n) => underWork(n, cfg.paths.work));
    const all = new Set(named.flatMap((n) => filesOf(n)));
    // A record named beside its output travels with it and is not copied twice.
    const outputs = [...all].filter((f) => !isRecordOf(f, all));
    if (a.as !== undefined && outputs.length !== 1) throw new Error('--as names one copy: name one output with it');

    // Everything is checked before anything is written.
    const plan = [];
    for (const rel of outputs) {
      const bytes = readFileSync(at(rel));
      const name = typeof a.as === 'string' ? a.as : basename(rel);
      const to = `${dest}${name}`;
      if (tooLarge(bytes.length, cfg.repo.maxFileMb)) throw new Error(`"${rel}" is ${bytes.length} bytes (${(bytes.length / 2 ** 20).toFixed(2)} MiB): as large as repo.maxFileMb = ${cfg.repo.maxFileMb} of the config or larger. Not kept; nothing was copied.`);
      const hash = sha256(bytes);
      let state = 'copied';
      if (existsSync(at(to))) {
        if (sha256(readFileSync(at(to))) === hash) state = 'already kept, the same bytes';
        else if (!a.replace) throw new Error(`"${to}" is kept already with other bytes. Give the copy another name with --as, or pass --replace. Nothing was copied.`);
        else state = 'replaced';
      }
      const record = existsSync(at(`${rel}.json`)) ? `${rel}.json` : null;
      if (record && tooLarge(statSync(at(record)).size, cfg.repo.maxFileMb)) throw new Error(`the record "${record}" is as large as repo.maxFileMb or larger. Nothing was copied.`);
      plan.push({ rel, to, bytes, hash, state, record });
    }
    const commit = git('rev-parse', 'HEAD');
    for (const p of plan) {
      mkdirSync(dirname(at(p.to)), { recursive: true });
      copyFileSync(at(p.rel), at(p.to));
      say(`${p.to}  ${p.bytes.length} bytes  sha256 ${p.hash}  (${p.state}; from ${p.rel})`);
      const recordTo = `${p.to}.json`;
      if (p.record) {
        copyFileSync(at(p.record), at(recordTo));
        const rb = readFileSync(at(recordTo));
        say(`${recordTo}  ${rb.length} bytes  sha256 ${sha256(rb)}  (its record, as the command wrote it)`);
      } else if (!p.to.endsWith('.json')) {
        const made = JSON.stringify({ keptFrom: p.rel, kept: mt(), sha256: p.hash, bytes: p.bytes.length, commit, note: 'This output carried no record of its own: npm run keep made this one.' }, null, 2) + '\n';
        writeFileSync(at(recordTo), made);
        say(`${recordTo}  ${Buffer.byteLength(made)} bytes  sha256 ${sha256(Buffer.from(made))}  (a record made here: the output carried none)`);
      } else {
        say(`${p.to} is a record by itself: none was added beside it`);
      }
    }
    say(`${plan.length} output${plan.length === 1 ? '' : 's'} in ${relative(at('.'), at(dest)).split(sep).join('/')}/, a tracked folder: git add and commit them. No file is as large as repo.maxFileMb = ${cfg.repo.maxFileMb}.`);
  } catch (e) {
    console.error(`keep: FAIL. ${e.message ?? e}`);
    process.exit(1);
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) main();
export const KEEP_FILE = join(dirname(fileURLToPath(import.meta.url)), 'keep.mjs');
