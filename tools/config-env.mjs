// What the config validator needs to know of the disk and of git (src/core/config.mjs).
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, realpathSync, renameSync, statSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { at, config, readJson } from './lib.mjs';
import { approvedNotChecked, assertConfig, requireApproved, validateConfig } from '../src/core/config.mjs';
import { levelsOfData } from './lib/game-data.mjs';

function git(...a) {
  try {
    return execFileSync('git', a, { cwd: at('.'), encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } }).trim();
  } catch {
    return null;
  }
}
export function sha256File(file) {
  return createHash('sha256').update(readFileSync(file)).digest('hex');
}

export function isSparse() {
  return git('config', '--get', 'core.sparseCheckout') === 'true';
}

function inTree(commit, path) {
  const clean = path.replace(/\/$/, '');
  const out = git('ls-tree', '--name-only', commit, '--', clean);
  return out !== null && out.length > 0;
}

/**
 * Where a caller that asks for it keeps the hashes of the approved pictures between starts (loadConfig with
 * `memory: true`), from the repo's top: under node_modules/, which git is told to leave out and no commit carries.
 */
export const APPROVED_MEMORY = 'node_modules/.cache/dusk-knight/approved-sha256.json';
/** The kind of the memory's file: a file of another kind is not read. */
const MEMORY_KIND = 'approved-sha256 1';
/**
 * How long a picture must have stood unchanged before its hash is taken from the memory, in milliseconds: a
 * number of this tool, none of the game. A file clock may be as coarse as two seconds (FAT) and is some
 * milliseconds on the others, so a write inside one tick leaves size and times as they were; a picture
 * younger than this is read whole.
 */
export const SETTLE_MS = 2000;
const NS_PER_MS = 1_000_000n;

/**
 * A memory of the hashes of files, for approvedCheck. `sha256(file)` gives the hash remembered only where the
 * file's stamp is the one remembered (device, number on the disk, size, time of the last change of content,
 * time of the last change of any kind, which no program can set) and both times are older than SETTLE_MS by
 * `clock`; every other file is read whole. `read` and `kept` name what was read and what was taken from the
 * memory. `save()` writes the memory whole by a rename, only where something was read, and throws nothing:
 * a memory that cannot be read or written costs a whole read and nothing else.
 * @param {string} file the memory's file
 * @param {() => bigint} [clock] the time now, in nanoseconds since 1970
 */
export function rememberedHashes(file, clock = () => BigInt(Date.now()) * NS_PER_MS) {
  let held = {};
  try {
    const was = JSON.parse(readFileSync(file, 'utf8'));
    if (was && was.kind === MEMORY_KIND && was.files && typeof was.files === 'object' && !Array.isArray(was.files)) held = was.files;
  } catch { /* none yet, or not one of ours: everything is read */ }
  const next = {};
  const memory = {
    /** @type {string[]} */ read: [],
    /** @type {string[]} */ kept: [],
    sha256(path) {
      // The stamp is taken BEFORE the bytes: a change after it gives another stamp at the next call.
      const st = statSync(path, { bigint: true });
      const stamp = `${st.dev} ${st.ino} ${st.size} ${st.mtimeNs} ${st.ctimeNs}`;
      const newest = st.mtimeNs > st.ctimeNs ? st.mtimeNs : st.ctimeNs;
      const settled = clock() - newest >= BigInt(SETTLE_MS) * NS_PER_MS;
      const was = Object.hasOwn(held, path) ? held[path] : null;
      if (settled && was && was.stamp === stamp && typeof was.sha256 === 'string' && /^[0-9a-f]{64}$/.test(was.sha256)) {
        next[path] = was;
        memory.kept.push(path);
        return was.sha256;
      }
      const sha256 = sha256File(path);
      // A picture not yet settled is not remembered: it is read again at the next call.
      if (settled) next[path] = { stamp, sha256 };
      memory.read.push(path);
      return sha256;
    },
    save() {
      if (memory.read.length === 0 && Object.keys(next).length === Object.keys(held).length) return;
      const part = `${file}.${process.pid}.part`;
      try {
        mkdirSync(dirname(file), { recursive: true });
        writeFileSync(part, JSON.stringify({ kind: MEMORY_KIND, files: next }));
        renameSync(part, file);
      } catch { /* not kept: the next call reads whole */ }
    },
  };
  return memory;
}

/**
 * The check of references/approved/ against its manifest. With no memory it reads every picture that is on
 * disk, as the gate and `npm run check-config` do. With a memory (rememberedHashes) it reads the pictures the
 * memory does not hold as they stand now; the manifest is read and compared at every call either way, and the
 * answer is the same.
 * @param {any} cfg
 * @param {ReturnType<typeof rememberedHashes> | null} [memory]
 */
export function approvedCheck(cfg, memory = null) {
  const folder = cfg.paths.approved;
  const manifest = cfg.paths.manifest;
  const out = {
    manifestFound: existsSync(at(manifest)),
    // Tracked: the index of this clone names it (true in a sparse clone that did not check it out).
    manifestTracked: git('ls-files', '--error-unmatch', '--', manifest) !== null,
    sparse: isSparse(), total: 0, checked: 0, mismatched: [], missing: [], notInManifest: [],
  };
  if (!out.manifestFound) return out;
  const named = new Set();
  for (const line of readFileSync(at(manifest), 'utf8').split('\n')) {
    const m = line.match(/^([0-9a-f]{64})\s+\*?(.+)$/);
    if (!m) continue;
    out.total++;
    named.add(m[2]);
    const file = at(folder, m[2]);
    if (!existsSync(file)) { out.missing.push(m[2]); continue; }
    out.checked++;
    if ((memory ? memory.sha256(file) : sha256File(file)) !== m[1]) out.mismatched.push(m[2]);
  }
  if (memory) memory.save();
  const manifestName = manifest.slice(folder.length);
  for (const name of existsSync(at(folder)) ? readdirSync(at(folder)) : []) {
    if (name === manifestName || named.has(name)) continue;
    if (statSync(at(folder, name)).isFile()) out.notInManifest.push(name);
  }
  return out;
}

/**
 * @param {object} [cfg]
 * @param {{ memory?: ReturnType<typeof rememberedHashes> | null }} [opts] `memory`: handed on to approvedCheck; none: every approved picture is read.
 */
export function makeEnv(cfg = config(), opts = {}) {
  const sparse = isSparse();
  const haveGit = git('rev-parse', '--git-dir') !== null;
  const planCommitKnown = haveGit && git('cat-file', '-e', `${cfg.plan.commit}^{commit}`) !== null;
  let planSettingNames = [];
  try { planSettingNames = Object.keys(readJson('src/scenes/test/plan-values.json').values).filter((n) => !n.startsWith('cap_row_')); } catch { /* not made yet */ }
  // Once the pipeline has made src/data/, every named setting of the plan is searched for.
  let settingsListed = false;
  try {
    const all = Object.keys(readJson(`${cfg.paths.data}settings.json`));
    if (all.length) { planSettingNames = [...new Set([...planSettingNames, ...all])]; settingsListed = true; }
  } catch { /* src/data/ is not made yet */ }
  // The ids of the levels the data holds ("LA1.1": a land's code, a full stop, the level's number in the land),
  // which a view's `level` is held against; null while src/data/ holds no levels.
  let levelIds = null;
  try {
    const ids = levelsOfData(readJson(`${cfg.paths.data}levels.json`)).levels;
    if (ids.length) levelIds = ids;
  } catch { /* src/data/ is not made yet */ }
  let dataCommit = null;
  // The pipeline writes the plan commit it read into src/data/MANIFEST.json (planCommit).
  for (const candidate of [`${cfg.paths.data}MANIFEST.json`, 'src/data/SOURCE.json', 'src/data/source.json', 'src/data/meta.json', 'src/data/index.json']) {
    if (!existsSync(at(candidate))) continue;
    try {
      const j = readJson(candidate);
      dataCommit = j.planCommit ?? j.commit ?? j.plan?.commit ?? null;
      if (dataCommit) break;
    } catch { /* not JSON */ }
  }
  return {
    packageName: readJson('package.json').name ?? null,
    pathState(path) {
      if (existsSync(at(path))) return { state: 'present' };
      if (!haveGit) return { state: 'missing', why: 'not on disk, and git is not here to say whether it is tracked' };
      if (inTree('HEAD', path)) {
        return sparse ? { state: 'tracked-not-checked-out' } : { state: 'missing', why: 'tracked by git and gone from disk' };
      }
      if (planCommitKnown && inTree(cfg.plan.commit, path)) return { state: 'missing', why: `the plan laid it at ${cfg.plan.commit} and it is gone` };
      return { state: 'yet-to-make' };
    },
    approved: approvedCheck(cfg, opts.memory ?? null),
    sha256(file) { return existsSync(at(file)) ? sha256File(at(file)) : null; },
    data: { exists: existsSync(at(cfg.paths.data)), commit: dataCommit },
    planSettingNames,
    settingsListed,
    levelIds,
  };
}

/**
 * The word of the environment that the ride of a cut sets (row O3516, the lead's kp116 (3) (a)): under it a
 * clone that could not check the approved pictures against their manifest does not load the config at all, so
 * that the page config (vite.config.ts, which loads it at every start of Vite: the build, the page and the
 * tests alike) ends other than 0, and no cut passes that check by not seeing it. Without the word nothing is
 * changed: a narrowed clone says NOT CHECKED and works on, and its run is no measure of that check.
 * PICK (the row names no word; kit/08-BUILD-ORDER.md, Phase 0, step 12 names the check and no word for it):
 * the name of the flag that asks the same of npm run check-config, --require-approved. To undo: this word,
 * the two functions under it and the two lines of loadConfig that read them.
 */
export const REQUIRE_APPROVED = 'REQUIRE_APPROVED';

/** Is the word set: by anything but no word, the empty word and 0. @param {Record<string, string | undefined>} [environment] */
export function approvedRequired(environment = process.env) {
  const word = environment[REQUIRE_APPROVED];
  return word !== undefined && word.trim() !== '' && word.trim() !== '0';
}

/**
 * What the word asks of a result: null where it is not set or the hash check ran whole, else the words of the fault.
 * @param {{ notChecked: string[] }} result @param {Record<string, string | undefined>} [environment]
 */
export function requiredFault(result, environment = process.env) {
  if (!approvedRequired(environment)) return null;
  const line = approvedNotChecked(result);
  return line ? `config: FAIL. ${REQUIRE_APPROVED} is set, as the ride of a cut sets it, and the approved pictures were not checked: no run passes that check by not seeing it. ${line}` : null;
}

/**
 * The file Node is started with where the start is the test runner's own (`npx vitest`, `npm test`, and
 * node_modules/.bin/vitest, which is a link to it), from the repo's top.
 */
export const RUNNER_START = 'node_modules/vitest/vitest.mjs';
/** The word the runner writes into its own process's VITEST before it loads a config, and the value it writes. */
const RUNNER_SAYS = 'true';

/**
 * Whether this process is a test run's own start, and nothing else: the runner's own process, the one that
 * loads vite.config.ts for a run of tests. True only where BOTH hold: the runner said so in VITEST, and the
 * file Node was started with is the runner's own (links followed on both sides).
 * VITEST alone is not enough: every child of a test run carries it, so a build, a page server or a tool that a
 * test starts would be taken for a test run. The file alone is not enough either: it is asked together with
 * the runner's own word. Anything that cannot be read is a no: the slow and whole side.
 * PICK (the lead's tl23 of Dec 12, 2026, 12:29 AM MT, (2): "How the line knows a test run is your pick"):
 * a start of the runner from a program of our own (vitest's API under another file) is NOT known as one and
 * reads whole; no tool of this repo starts it so today. Easy to undo: this one function.
 * @param {Record<string, string | undefined>} [env]
 * @param {readonly string[]} [argv]
 */
export function testRunStart(env = process.env, argv = process.argv) {
  if (env.VITEST !== RUNNER_SAYS) return false;
  const started = argv[1];
  if (typeof started !== 'string' || started.length === 0) return false;
  try {
    return realpathSync(started) === realpathSync(at(RUNNER_START));
  } catch {
    return false;
  }
}

/** The word a caller of loadConfig writes to ask for the memory in a test run's own start alone. */
export const IN_A_TEST_RUN = 'test-run';

/**
 * Whether a call of loadConfig takes the hashes from the memory. No word, or any word but the two below: no.
 * `true`: yes, wherever it is called. `'test-run'`: only where the process is a test run's own start.
 * @param {unknown} word what the caller wrote as `memory`
 * @param {Record<string, string | undefined>} [env]
 * @param {readonly string[]} [argv]
 */
export function memoryAsked(word, env = process.env, argv = process.argv) {
  if (word === true) return true;
  if (word === IN_A_TEST_RUN) return testRunStart(env, argv);
  return false;
}

/**
 * Loads and validates. Throws loudly on a fault, and under REQUIRE_APPROVED on approved pictures that were
 * not checked. Returns the config, the result and the env.
 * What a caller hands are fields of ONE object, so that a word of one row stands beside the others and none is
 * read as another (rows O3516 and O3300, joined here).
 * The bare call reads every approved picture (the gate, `npm run check-config`). `memory: true` takes the
 * hashes of the pictures that did not move from APPROVED_MEMORY: for a caller that starts often.
 * `memory: 'test-run'` (vite.config.ts) does so only where the process is a test run's own start
 * (testRunStart): a build, the page server and every tool read every picture whole.
 * @param {{ environment?: Record<string, string | undefined>, envOf?: (cfg: any, opts?: any) => any, memory?: boolean | 'test-run' }} [opts]
 *   `environment` where the word REQUIRE_APPROVED is read (process.env); `envOf` what is known of the disk and
 *   of git (makeEnv): a test hands its own; `memory` as said above
 */
export function loadConfig(opts = {}) {
  const environment = opts.environment ?? process.env;
  const envOf = opts.envOf ?? makeEnv;
  const cfg = config();
  const env = envOf(cfg, { memory: memoryAsked(opts.memory) ? rememberedHashes(at(APPROVED_MEMORY)) : null });
  const result = assertConfig(cfg, env);
  const fault = requiredFault(result, environment);
  if (fault) throw new Error(fault);
  return { cfg, env, result };
}

export function printResult(result, log = console.log) {
  for (const n of result.notChecked) log(`config: ${n}`);
  for (const n of result.notes) log(`config: ${n}`);
}

export { requireApproved, validateConfig };
