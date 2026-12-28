import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { sourcePath } from '../lib/source-path.mjs';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', '..');
export const CONFIG = JSON.parse(fs.readFileSync(path.join(ROOT, 'config/showcase.json'), 'utf8'));
export const DATA = path.join(ROOT, CONFIG.paths.data);
export const OVERRIDES = path.join(ROOT, CONFIG.plan.overrides);
export const MODEL = path.join(ROOT, CONFIG.plan.model);
export const CHECKS = ['settings', 'build', 'catalogue', 'feel', 'weapons'];

const recordTexts = new Map();
/** A file of the planning record: from the tree, or from the plan commit when this clone does not hold it (as the build reads it). */
export function recordText(file) {
  if (!recordTexts.has(file)) {
    const p = path.join(ROOT, sourcePath(file));
    if (fs.existsSync(p)) recordTexts.set(file, fs.readFileSync(p, 'utf8'));
    else {
      const r = spawnSync('git', ['show', `${CONFIG.plan.commit}:${file}`], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 28, env: { ...process.env, GIT_TERMINAL_PROMPT: '0' } });
      if (r.status !== 0) throw new Error(`${file} is not in this clone and git show ${CONFIG.plan.commit}:${file} failed: ${r.stderr}`);
      recordTexts.set(file, r.stdout);
    }
  }
  return recordTexts.get(file);
}

export const loadData = (name) => JSON.parse(fs.readFileSync(path.join(DATA, name), 'utf8'));
export const tmpDir = (tag) => fs.mkdtempSync(path.join(os.tmpdir(), `${CONFIG.slug}-${tag}-`));

export function writeFiles(dir, files) {
  for (const [name, text] of Object.entries(files)) {
    const p = path.join(dir, name);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  }
}

/** Runs one of the plan's check scripts as it stands. No bytecode is written into the planning record. */
export function runCheck(name) {
  const r = spawnSync('python3', ['-B', path.join(MODEL, `check_${name}.py`)], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26, env: { ...process.env, PYTHONDONTWRITEBYTECODE: '1' } });
  const kept = fs.readFileSync(path.join(MODEL, `check_${name}_output.txt`), 'utf8');
  return { status: r.status, stdout: r.stdout ?? '', stderr: r.stderr ?? '', kept };
}

let fixtures;
/** What the plan's check scripts read from the plan's tables (asked of the scripts themselves). */
export function planFixtures() {
  if (!fixtures) {
    const r = spawnSync('python3', ['-B', path.join(ROOT, 'pipeline/tests/plan_fixtures.py')], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
    if (r.status !== 0) throw new Error(`plan_fixtures.py failed: ${r.stderr}`);
    fixtures = JSON.parse(r.stdout);
  }
  return fixtures;
}

export const near = (a, b) => typeof a === 'number' && typeof b === 'number' && Math.abs(a - b) <= 1e-9 * Math.max(1, Math.abs(a), Math.abs(b));
/** Every number of a plan text, in order, read as check_build.py reads them (a/b is a fraction). */
export const numbersIn = (raw) => (String(raw).match(/\d+(?:\.\d+)?(?:\/\d+)?/g) ?? []).map((x) => { const [a, b] = x.split('/'); return b ? Number(a) / Number(b) : Number(a); });
export const sameNumbers = (a, b) => a.length === b.length && a.every((x, i) => near(x, b[i]));
