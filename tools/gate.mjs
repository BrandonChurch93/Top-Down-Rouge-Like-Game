// npm run gate -- --phase 0: one pass or fail line for each machine check this scaffold owns
// (M1, M6, M15), with the evidence the table of kit/07-QUALITY-GATES.md names.
// M3 belongs to the data pipeline: it is printed as "not built here".
//   --frames 120   the frames looked at in each window for M6      --gpu
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { args, at, config, mt } from './lib.mjs';
import { record } from './browser.mjs';
import { measureScene } from './measure-scene.mjs';

const a = args();
const phase = String(a.phase ?? '');
if (phase !== '0') {
  console.error(`gate: FAIL. Only Phase 0 is built here: npm run gate -- --phase 0 (asked: ${phase === '' ? 'no phase' : `phase ${phase}`}).`);
  process.exit(1);
}
const cfg = config();
const lines = [];
const log = [];
const say = (id, state, text) => { const l = `gate: ${id.padEnd(3)} ${state.padEnd(14)} ${text}`; lines.push({ id, state, text }); console.log(l); };
const git = (...p) => spawnSync('git', p, { cwd: at('.'), encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });

// ---- M1: the game builds and every test passes.
function run(script) {
  const t0 = process.hrtime.bigint();
  const r = spawnSync('npm', ['run', script], { cwd: at('.'), encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  const seconds = Number(process.hrtime.bigint() - t0) / 1e9;
  log.push(`===== npm run ${script}: exit code ${r.status}, ${seconds.toFixed(2)} s, ${mt()}`, r.stdout ?? '', r.stderr ?? '');
  return { code: r.status, seconds, out: (r.stdout ?? '') + (r.stderr ?? '') };
}
{
  const head = git('rev-parse', '--short', 'HEAD').stdout.trim();
  const dirty = git('status', '--porcelain').stdout.split('\n').filter(Boolean).length;
  const build = run('build');
  const test = run('test');
  const count = test.out.match(/Tests\s+(\d+) passed(?:.*?\((\d+)\))?/);
  const failedTests = test.out.match(/Tests\s+.*?(\d+) failed/);
  const ok = build.code === 0 && test.code === 0;
  say('M1', ok ? 'PASS' : 'FAIL',
    `npm run build exit code ${build.code} (${build.seconds.toFixed(1)} s); npm test exit code ${test.code} (${test.seconds.toFixed(1)} s` +
    `${count ? `, ${count[1]} tests passed` : ''}${failedTests ? `, ${failedTests[1]} failed` : ''}); at commit ${head}` +
    `${dirty ? `, with ${dirty} uncommitted paths in the working tree (not a clean clone)` : ', working tree clean'}; log out/work/gate/phase-0.log`);
}

// ---- M3: not this agent's.
say('M3', 'NOT BUILT HERE', `the plan's numbers against the built data is the data pipeline's check (npm run data, branch agent/pipeline); nothing is measured here`);

// ---- M6: the caps by device hold in the densest scene (here: the test scene).
try {
  const frames = a.frames ? Number(a.frames) : 120;
  const r = await measureScene({ frames, warm: 0, captured: 0, gpu: Boolean(a.gpu) });
  const parts = [];
  let ok = true;
  for (const [name, w] of Object.entries(r.windows)) {
    if (!(w.highestAlive <= w.cap) || w.cap <= 0) ok = false;
    parts.push(`${name} ${w.width}x${w.height} ${w.highestAlive} of ${w.cap} (row ${w.capRow}, event cap; ordinary ${w.capOrdinary})`);
  }
  log.push(`===== M6, ${mt()}`, JSON.stringify(r, null, 2));
  say('M6', ok ? 'PASS' : 'FAIL', `the test scene, frames 0 to ${frames - 1}, highest count of enemies alive beside the cap: ${parts.join('; ')}`);
} catch (e) {
  log.push(`===== M6 fault: ${e.stack ?? e}`);
  say('M6', 'FAIL', `the test scene could not be measured: ${e.message ?? e}`);
}

// ---- M15: no tracked file as large as repo.maxFileMb; no key or password tracked.
{
  const limitMb = cfg.repo?.maxFileMb;
  const tracked = git('ls-files', '-z').stdout.split('\0').filter(Boolean);
  let largest = { path: null, bytes: -1 };
  let present = 0;
  let absent = 0;
  let searched = 0;
  let skippedBinary = 0;
  const over = [];
  const hits = [];
  // Each pattern is written so that its own source text does not match it.
  const patterns = [
    ['a private key block', /-----BEGIN [A-Z ]*PRIVATE KEY-----/],
    ['a GitHub token', /\b(?:gh[pousr]_[A-Za-z0-9]{36,}|github_pat_[A-Za-z0-9_]{60,})\b/],
    ['an API key of the sk- kind', /\bsk-(?:proj-|ant-)?[A-Za-z0-9_-]{32,}\b/],
    ['an AWS access key', /\b(?:AKIA|ASIA)[0-9A-Z]{16}\b/],
    ['a Slack token', /\bxox[abprs]-[A-Za-z0-9-]{10,}\b/],
    ['a Google API key', /\bAIza[0-9A-Za-z_-]{35}\b/],
    ['a Perplexity API key', /\bpplx-[A-Za-z0-9]{40,}\b/],
    ['an address with a password in it', /\b[a-z][a-z0-9+.-]*:\/\/[^\s/:@'"]+:[^\s/@'"]{3,}@[A-Za-z0-9.-]+/],
    ['a password, secret, token or key set to a value', /\b(?:pass(?:word|wd)?|secret|token|api[_-]?key|access[_-]?key|private[_-]?key)["']?\s*[:=]\s*["'][A-Za-z0-9+/_\-.=]{12,}["']/i],
  ];
  const binary = /\.(png|jpe?g|webp|gif|avif|ico|mp4|mov|webm|mp3|wav|ogg|flac|m4a|pdf|zip|gz|woff2?|ttf|otf|psd|glb|bin|ktx2|basis)$/i;
  for (const path of tracked) {
    const file = at(path);
    if (!existsSync(file)) { absent++; continue; }
    const st = statSync(file);
    if (!st.isFile()) continue;
    present++;
    if (st.size > largest.bytes) largest = { path, bytes: st.size };
    if (limitMb && st.size >= limitMb * 1024 * 1024) over.push(path);
    if (binary.test(path) || st.size > 8 * 1024 * 1024) { skippedBinary++; continue; }
    const text = readFileSync(file, 'latin1');
    searched++;
    for (const [what, re] of patterns) {
      const m = re.exec(text);
      if (m) hits.push({ path, line: text.slice(0, m.index).split('\n').length, what });
    }
  }
  const mb = (b) => (b / 1024 / 1024).toFixed(3);
  const ok = Number.isFinite(limitMb) && over.length === 0 && hits.length === 0 && present > 0;
  log.push(`===== M15, ${mt()}`, JSON.stringify({ limitMb, tracked: tracked.length, present, absent, searched, skippedBinary, largest, over, hits }, null, 2));
  say('M15', ok ? 'PASS' : 'FAIL',
    `largest tracked file ${largest.path} at ${mb(largest.bytes)} MiB against repo.maxFileMb ${limitMb}${over.length ? `; ${over.length} at or over the limit: ${over.slice(0, 5).join(', ')}` : ''}` +
    `; ${present} of ${tracked.length} tracked files are checked out and were sized` +
    `${absent ? ` (${absent} are not checked out in this sparse clone: their sizes are NOT MEASURED here)` : ''}` +
    `; search for keys and passwords in ${searched} text files (${skippedBinary} pictures, sounds and other binary files not searched): ${hits.length} found` +
    `${hits.length ? `: ${hits.slice(0, 8).map((h) => `${h.path}:${h.line} (${h.what})`).join(', ')}` : ''}`);
}

mkdirSync(at('out/work/gate'), { recursive: true });
writeFileSync(at('out/work/gate/phase-0.log'), [`gate, phase 0, ${mt()}`, ...lines.map((l) => `gate: ${l.id} ${l.state} ${l.text}`), '', ...log].join('\n') + '\n');
writeFileSync(at('out/work/gate/phase-0.json'), JSON.stringify(record({ made: mt(), phase: 0, lines }), null, 2) + '\n');
const failed = lines.filter((l) => l.state === 'FAIL').map((l) => l.id);
console.log(`gate: phase 0, the checks built here: ${failed.length ? `FAIL (${failed.join(', ')})` : 'PASS (M1, M6, M15)'}; M3 is not built here, so the Phase 0 gate as a whole is not shown by this run`);
process.exit(failed.length ? 1 : 0);
