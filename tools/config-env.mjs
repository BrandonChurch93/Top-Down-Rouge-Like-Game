// What the config validator needs to know of the disk and of git (src/core/config.mjs).
import { createHash } from 'node:crypto';
import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { at, config, readJson } from './lib.mjs';
import { assertConfig, requireApproved, validateConfig } from '../src/core/config.mjs';
import { levelsOfData } from './lib/gate2.mjs';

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

/** The check of references/approved/ against its manifest. Reads every picture that is on disk. */
export function approvedCheck(cfg) {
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
    if (sha256File(file) !== m[1]) out.mismatched.push(m[2]);
  }
  const manifestName = manifest.slice(folder.length);
  for (const name of existsSync(at(folder)) ? readdirSync(at(folder)) : []) {
    if (name === manifestName || named.has(name)) continue;
    if (statSync(at(folder, name)).isFile()) out.notInManifest.push(name);
  }
  return out;
}

export function makeEnv(cfg = config()) {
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
    approved: approvedCheck(cfg),
    sha256(file) { return existsSync(at(file)) ? sha256File(at(file)) : null; },
    data: { exists: existsSync(at(cfg.paths.data)), commit: dataCommit },
    planSettingNames,
    settingsListed,
    levelIds,
  };
}

/** Loads and validates. Throws loudly on a fault. Returns the config, the result and the env. */
export function loadConfig() {
  const cfg = config();
  const env = makeEnv(cfg);
  const result = assertConfig(cfg, env);
  return { cfg, env, result };
}

export function printResult(result, log = console.log) {
  for (const n of result.notChecked) log(`config: ${n}`);
  for (const n of result.notes) log(`config: ${n}`);
}

export { requireApproved, validateConfig };
