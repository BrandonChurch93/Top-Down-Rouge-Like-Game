// The one loader and validator of config/showcase.json (kit/05-ARCHITECTURE.md, The config).
// Plain JavaScript, so that the helper commands (Node) and the page (through Vite) run the same code.
// It is pure: what it needs to know of the disk and of git comes in as `env` (tools/config-env.mjs).
//
// It fails loudly: `assertConfig` throws one error that lists every fault. A check that could not
// run (the approved pictures in a sparse clone, src/data/ before the pipeline) is never a pass:
// it is returned under `notChecked` and printed by every command that validates.

/** @typedef {{ state: 'present' | 'tracked-not-checked-out' | 'yet-to-make' | 'missing', why?: string }} PathState */
/**
 * @typedef {object} ConfigEnv
 * @property {string | null} packageName  the name in package.json
 * @property {(path: string) => PathState} pathState
 * @property {{ manifestFound: boolean, manifestTracked: boolean, sparse: boolean, total: number, checked: number, mismatched: string[], missing: string[], notInManifest: string[] }} approved
 * @property {(file: string) => string | null} sha256  the sha256 of a file on disk, or null when it is not there
 * @property {{ exists: boolean, commit: string | null }} data  src/data/ and the plan commit it was made from
 * @property {string[]} planSettingNames  names of settings of the plan; none may be a key of the config
 * @property {boolean} [settingsListed]  true when the names are every setting src/data/ lists
 * @property {string[] | null} [levelIds]  the ids of the levels src/data/ holds ("LA1.1"); null or absent while it holds none
 */

const REQUIRED = [
  'name', 'slug', 'pageTitle', 'packageName', 'seed', 'repo.url', 'repo.branch', 'repo.maxFileMb',
  'plan.commit', 'paths.config', 'paths.approved', 'paths.manifest', 'paths.data', 'paths.work',
  'phases', 'windows', 'units', 'keys', 'approved.folder', 'approved.manifest', 'export.files',
  'quality.aim', 'quality.minimum', 'quality.hours', 'formats.game', 'tiers', 'modes', 'build.packs',
  'commands.template', 'commands.added', 'stack.renderer', 'working', 'hosting',
];
const MODES = ['live', 'autopilot', 'capture', 'probe'];

function get(obj, dotted) {
  let v = obj;
  for (const part of dotted.split('.')) {
    if (v === null || typeof v !== 'object' || !(part in v)) return undefined;
    v = v[part];
  }
  return v;
}

/** The windows of the config, without its note. */
export function windowsOf(cfg) {
  const out = {};
  for (const [key, w] of Object.entries(cfg.windows ?? {})) {
    if (key === 'note') continue;
    out[key] = w;
  }
  return out;
}

function everyKey(value, visit, path = '') {
  if (value === null || typeof value !== 'object') return;
  if (Array.isArray(value)) { value.forEach((v, i) => everyKey(v, visit, `${path}[${i}]`)); return; }
  for (const [k, v] of Object.entries(value)) {
    visit(k, path ? `${path}.${k}` : k, v);
    everyKey(v, visit, path ? `${path}.${k}` : k);
  }
}

/**
 * @param {any} cfg
 * @param {ConfigEnv} env
 * @returns {{ errors: string[], notChecked: string[], notes: string[] }}
 */
export function validateConfig(cfg, env) {
  const errors = [];
  const notChecked = [];
  const notes = [];
  if (cfg === null || typeof cfg !== 'object' || Array.isArray(cfg)) {
    return { errors: ['config/showcase.json is not an object'], notChecked, notes };
  }

  // 1. Missing keys.
  for (const key of REQUIRED) {
    if (get(cfg, key) === undefined) errors.push(`missing key: ${key}`);
  }
  if (errors.length) return { errors, notChecked, notes };

  // 2. The project name is one name everywhere (kit/shared/HOUSE-RULES.md, Project names).
  const kebab = String(cfg.name).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  if (cfg.pageTitle !== cfg.name) errors.push(`pageTitle "${cfg.pageTitle}" is not the project name "${cfg.name}"`);
  if (cfg.slug !== kebab) errors.push(`slug "${cfg.slug}" is not the project name as a slug ("${kebab}")`);
  if (cfg.packageName !== kebab) errors.push(`packageName "${cfg.packageName}" is not the project name as a slug ("${kebab}")`);
  if (env.packageName !== null && env.packageName !== cfg.packageName) {
    errors.push(`package.json is named "${env.packageName}", the config says "${cfg.packageName}"`);
  }
  for (const [k, v] of Object.entries(cfg.export.files)) {
    if (typeof v !== 'string' || !v.startsWith(`${cfg.name} - `)) errors.push(`export.files.${k} does not begin with the project name`);
  }

  // 3. Plain values.
  if (!Number.isInteger(cfg.seed)) errors.push(`seed is not a whole number: ${JSON.stringify(cfg.seed)}`);
  if (!(typeof cfg.repo.maxFileMb === 'number' && cfg.repo.maxFileMb > 0)) errors.push('repo.maxFileMb is not a number above 0');
  if (!(cfg.quality.minimum <= cfg.quality.aim)) errors.push('quality.minimum is above quality.aim');
  if (cfg.build.packs !== false) errors.push('build.packs is on: the showcase build is made with packs off (game-plan/PACKS.md, section 2)');

  // 4. The modes: the four of kit/05-ARCHITECTURE.md, Modes, and no other.
  const modes = Array.isArray(cfg.modes) ? cfg.modes : [];
  if (modes.length !== MODES.length || MODES.some((m) => !modes.includes(m))) {
    errors.push(`modes must be exactly ${MODES.join(', ')}; the config has ${JSON.stringify(cfg.modes)}`);
  }

  // 5. The windows, and what names them.
  const windows = windowsOf(cfg);
  const windowNames = Object.keys(windows);
  if (windowNames.length === 0) errors.push('windows holds no window');
  for (const [key, w] of Object.entries(windows)) {
    if (!w || !Number.isInteger(w.width) || !Number.isInteger(w.height) || w.width <= 0 || w.height <= 0) {
      errors.push(`windows.${key} needs a whole width and height above 0`);
    }
  }
  if (!Array.isArray(cfg.formats.game) || cfg.formats.game.length === 0) errors.push('formats.game is empty');
  for (const f of cfg.formats.game ?? []) {
    if (!windowNames.includes(f)) errors.push(`formats.game names "${f}", which is not a window`);
  }

  // 6. The units and their views.
  const phaseIds = Array.isArray(cfg.phases) ? cfg.phases.map((p) => p.id) : [];
  if (phaseIds.length === 0) errors.push('phases is empty');
  const keyNames = new Set();
  for (const [i, k] of (Array.isArray(cfg.keys) ? cfg.keys : []).entries()) {
    if (!k || typeof k.key !== 'string' || typeof k.file !== 'string') { errors.push(`keys[${i}] needs a key and a file`); continue; }
    if (keyNames.has(k.key)) errors.push(`keys holds "${k.key}" twice`);
    keyNames.add(k.key);
  }
  for (const [unit, u] of Object.entries(cfg.units)) {
    if (!u || typeof u !== 'object') { errors.push(`units.${unit} is not an object`); continue; }
    if (u.builtInPhase !== undefined && u.builtInPhase !== null && !phaseIds.includes(u.builtInPhase)) {
      errors.push(`units.${unit}.builtInPhase ${u.builtInPhase} is not a phase`);
    }
    if (Array.isArray(u.pictures)) {
      for (const p of u.pictures) if (!keyNames.has(p)) errors.push(`units.${unit}.pictures names the key "${p}", which does not exist`);
    }
    for (const [view, v] of Object.entries(u.views ?? {})) {
      if (!v || typeof v !== 'object') continue;
      const where = `units.${unit}.views.${view}`;
      if (v.window !== null && v.window !== undefined && !windowNames.includes(v.window)) {
        errors.push(`${where}.window names "${v.window}", which is not a window`);
      }
      // A replay is a file of the repo; a level is a level of the data by its id, never a path.
      if (typeof v.replay === 'string' && env.pathState(v.replay).state !== 'present') {
        errors.push(`${where}.replay names "${v.replay}", which does not exist`);
      }
      if (typeof v.level === 'string') {
        if (!Array.isArray(env.levelIds)) {
          notChecked.push(`${where}.level "${v.level}" against the levels of ${cfg.paths.data}: NOT CHECKED. ${cfg.paths.data} holds no levels yet (npm run data, pipeline/).`);
        } else if (!env.levelIds.includes(v.level)) {
          errors.push(`${where}.level names "${v.level}", which is no level of ${cfg.paths.data} (it holds ${env.levelIds.length}${env.levelIds.length ? `, ${env.levelIds[0]} to ${env.levelIds[env.levelIds.length - 1]}` : ''})`);
        }
      }
    }
  }

  // 7. The paths of `paths` and `plan`: each exists, but for one the build has yet to make.
  const pathEntries = [];
  for (const [k, v] of Object.entries(cfg.paths)) {
    for (const p of Array.isArray(v) ? v : [v]) if (typeof p === 'string') pathEntries.push([`paths.${k}`, p]);
  }
  for (const [k, v] of Object.entries(cfg.plan)) {
    if (typeof v !== 'string' || /Note$|^commit$|^quotesCheckedAt$|^lengthUnit|^simStepSetting/.test(k)) continue;
    pathEntries.push([`plan.${k}`, v]);
  }
  const yetToMake = [];
  const notCheckedOut = [];
  for (const [key, p] of pathEntries) {
    const s = env.pathState(p);
    if (s.state === 'missing') errors.push(`${key}: "${p}" is missing${s.why ? ` (${s.why})` : ''}`);
    else if (s.state === 'yet-to-make') yetToMake.push(p);
    else if (s.state === 'tracked-not-checked-out') notCheckedOut.push(p);
  }
  if (yetToMake.length) notes.push(`paths the build has yet to make (${yetToMake.length}): ${yetToMake.join(', ')}`);
  if (notCheckedOut.length) notes.push(`paths that are tracked and not checked out in this sparse clone (${notCheckedOut.length}): ${notCheckedOut.join(', ')}`);

  // 8. The approved pictures, by hash (kit/08-BUILD-ORDER.md, Phase 0, step 12).
  const a = env.approved;
  if (!a.manifestFound && a.sparse && a.manifestTracked) {
    // The manifest is tracked by git and this sparse clone did not check it out: like the pictures
    // themselves, that is neither a pass nor a fault of the config. It is said, and the work goes on.
    notChecked.push(
      `the approved pictures: NOT CHECKED. This is a sparse clone and ${cfg.paths.manifest} itself is tracked by git and not checked out, ` +
      `so no hash of ${cfg.paths.approved} could be read. The hash check has not passed. On a machine that holds ${cfg.paths.approved} it checks every hash.`,
    );
  } else if (!a.manifestFound) {
    errors.push(
      `${cfg.paths.manifest} is missing: the approved pictures cannot be checked ` +
      `(${a.manifestTracked ? 'git tracks it and this clone is not sparse, so it is gone from disk' : 'git does not track it'})`,
    );
  } else {
    for (const f of a.mismatched) errors.push(`approved picture differs from ${cfg.paths.manifest}: ${f}`);
    // The manifest names the approved pictures. The folder also holds its own records (tables, a
    // README, contact sheets, keys.json) that the manifest does not name: they carry no hash to check,
    // so they are said, not failed.
    if (a.notInManifest.length) {
      notes.push(`files of ${cfg.paths.approved} that ${cfg.paths.manifest} does not name, so no hash of theirs is checked (${a.notInManifest.length}): ${a.notInManifest.join(', ')}`);
    }
    if (a.missing.length && !a.sparse) {
      for (const f of a.missing) errors.push(`missing approved picture: ${f}`);
    } else if (a.missing.length) {
      notChecked.push(
        `the approved pictures: NOT CHECKED. This is a sparse clone and ${a.missing.length} of the ${a.total} files of ${cfg.paths.manifest} are not checked out ` +
        `(${a.checked} checked, ${a.mismatched.length} differ). The hash check has not passed. On a machine that holds ${cfg.paths.approved} it checks every hash.`,
      );
    } else {
      notes.push(`the approved pictures: all ${a.total} hashes equal ${cfg.paths.manifest}`);
    }
  }
  const approvedFolder = String(cfg.paths.approved);
  for (const k of Array.isArray(cfg.keys) ? cfg.keys : []) {
    if (!k || typeof k.file !== 'string') continue;
    if (typeof k.sha256 === 'string') {
      // A picture approved in the build chat is checked against the sha256 its own entry carries.
      const got = env.sha256(k.file);
      if (got === null) errors.push(`keys "${k.key}": missing approved picture ${k.file}`);
      else if (got !== k.sha256) errors.push(`keys "${k.key}": ${k.file} differs from the sha256 of its entry`);
    } else if (!k.file.startsWith(approvedFolder)) {
      errors.push(`keys "${k.key}": ${k.file} is outside ${approvedFolder} and carries no sha256`);
    }
  }

  // 9. plan.commit is the commit src/data/ was made from.
  if (!env.data.exists) {
    notChecked.push(`plan.commit against ${cfg.paths.data}: NOT CHECKED. ${cfg.paths.data} is not built yet (npm run data, pipeline/).`);
  } else if (env.data.commit === null) {
    notChecked.push(`plan.commit against ${cfg.paths.data}: NOT CHECKED. ${cfg.paths.data} exists and the validator found no record of the plan commit it was made from.`);
  } else if (env.data.commit !== cfg.plan.commit) {
    errors.push(`plan.commit is ${cfg.plan.commit}, ${cfg.paths.data} was made from ${env.data.commit}`);
  }

  // 10. The config holds no number of the game: no key of it is a setting of the plan.
  // A key that only shares its name with a setting and holds a word of the kit (as stack.language,
  // beside the player's setting "language") is no number of the game: it is said in a note.
  const settings = new Set(env.planSettingNames);
  const sameNameOnly = [];
  everyKey(cfg, (key, path, held) => {
    if (!settings.has(key)) return;
    const holdsANumber = typeof held === 'number' || (typeof held === 'string' && held.trim() !== '' && Number.isFinite(Number(held)));
    if (holdsANumber || held === null || typeof held === 'boolean' || typeof held === 'object') {
      errors.push(`${path}: "${key}" is a setting of the plan; its place is ${cfg.paths.data}`);
    } else {
      sameNameOnly.push(path);
    }
  });
  notes.push(`numbers of the game in the config: searched for ${settings.size} setting names of the plan as keys, none found. ${env.settingsListed ? `They are every setting that ${cfg.paths.data}settings.json lists.` : 'The search is by name only until src/data/ lists every setting.'}` +
    `${sameNameOnly.length ? ` ${sameNameOnly.length} key${sameNameOnly.length === 1 ? ' shares its' : 's share their'} name with a setting and hold${sameNameOnly.length === 1 ? 's' : ''} a word of the kit, no number: ${sameNameOnly.join(', ')}.` : ''}`);

  return { errors, notChecked, notes };
}

/** Throws one loud error that lists every fault. */
export function assertConfig(cfg, env) {
  const result = validateConfig(cfg, env);
  if (result.errors.length) {
    const lines = result.errors.map((e) => `  - ${e}`).join('\n');
    throw new Error(`config/showcase.json is not valid (${result.errors.length} fault${result.errors.length === 1 ? '' : 's'}):\n${lines}`);
  }
  return result;
}

/**
 * What the page needs of the config, and nothing more. Made at build time, never typed.
 * It holds nothing of the clone it was built in (what a sparse clone could not check is printed by the
 * commands and never put in the page), so the built site is the same bytes in every clone.
 */
export function runtimeView(cfg) {
  return {
    name: cfg.name,
    pageTitle: cfg.pageTitle,
    slug: cfg.slug,
    seed: cfg.seed,
    planCommit: cfg.plan.commit,
    windows: windowsOf(cfg),
    formats: [...cfg.formats.game],
    modes: [...cfg.modes],
    tiers: { preview: cfg.tiers.preview ?? null, final: cfg.tiers.final ?? null },
    renderer: cfg.stack.renderer,
    packs: cfg.build.packs,
  };
}

/** The line that says the approved pictures were not checked, or null when the hash check ran whole. */
export function approvedNotChecked(result) {
  return result.notChecked.find((n) => n.startsWith('the approved pictures: NOT CHECKED')) ?? null;
}

/** What --require-approved asks: null when the hash check ran whole, or the words of the failure. */
export function requireApproved(result) {
  const line = approvedNotChecked(result);
  return line ? `config: FAIL. --require-approved was given and the approved pictures were not checked. ${line}` : null;
}


/**
 * The state of gate line M1 (kit/07-QUALITY-GATES.md). It is green only when the build and the tests
 * end with exit code 0 and the approved pictures were checked against their manifest. A clone that
 * could not check them is NOT CHECKED: not a pass.
 * @param {{ buildCode: number | null, testCode: number | null, configFault: string | null, approvedNotChecked: string | null }} m
 * @returns {'PASS' | 'FAIL' | 'NOT CHECKED'}
 */
export function m1State(m) {
  if (m.buildCode !== 0 || m.testCode !== 0 || m.configFault) return 'FAIL';
  return m.approvedNotChecked ? 'NOT CHECKED' : 'PASS';
}
