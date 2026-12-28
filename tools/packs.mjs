// npm run packs (kit/05-ARCHITECTURE.md, the commands; kit/07-QUALITY-BAR.md l.45, row M13; game-plan/PACKS.md,
// sections 2 and 12): the proof build with the pack pages on, and the packs' tests run on it. It is never the
// showcase build: dist/ is not touched, the proof build lies in out/work/packs/dist/.
//
//   node tools/packs.mjs             the proof build, then the packs' tests on it
//   node tools/packs.mjs --no-build  the tests on the proof build as it lies
//
// Output: `packs: PASS`, `packs: FAIL` or `packs: NOT BUILT` last on the console, and the record
// out/work/packs/packs.json: { made, commit, built, why, dist: { path, files, bytes, sha256 } or null, command, code,
// tests: [{ file, titles, status }] }. Exit code 0 only on PASS. The gate (M13) reads the record's tests by
// the names game-plan/PACKS.md, section 12, gives.
//
// The seam with the packs' owner (K1), each a PICK until the two of us or the lead settle it:
//
// PICK (game-plan/PACKS.md, section 2, "The build setting `packs`"; config/showcase.json, build.packsNote: "The
// proof build with the pack pages on is made by the command packs and is not the showcase build"; the config
// check of src/core/config.mjs refuses build.packs other than false, so the committed config cannot be the
// switch): the proof build is made by the packs owner's own builder, `node src/packs/build/build.mjs --packs
// on --out out/work/packs/dist` (K1's mail of Dec 3, 2026, 12:53 AM MT: it loads vite.config.ts itself and
// swaps one file of the page for the proof build's entry; no code of the page reads a switch). This command
// spawns it and holds it to its exit code. DK_PACKS=on is set beside it for the tests alone.
//
// PICK (kit/07-QUALITY-BAR.md l.45, "`npm test`, `npm run packs`": the kit does not say where the tests of the
// proof build live): they are the test files under tests/packs/, run here by vitest with DK_PACKS=on and
// DK_PACKS_DIST naming the proof build; in npm test, where the switch is not set, a test that needs the proof
// build skips itself, and the one test of the showcase build (packs_off_build_holds_no_purchase_code) runs.
//
// While src/ holds no pack code, no builder of the proof build, or tests/packs/ no test, there is nothing to build and nothing to run:
// the command says NOT BUILT, writes the record with `built: false`, and exits 1.
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { args, at, mt } from './lib.mjs';
import { distSum } from './lib/dist-sum.mjs';
import { PACKS_PROOF_DIST, testsOf } from './lib/game-data.mjs';

export const PACKS = {
  env: 'DK_PACKS',
  on: 'on',
  distEnv: 'DK_PACKS_DIST',
  dist: PACKS_PROOF_DIST,
  record: 'out/work/packs/packs.json',
  report: 'out/work/packs/vitest.json',
  tests: 'tests/packs',
  code: 'src/packs',
  builder: 'src/packs/build/build.mjs',
};

/** The test files of a folder, from the repo's root, sorted. Pure over a listing. */
export function testFiles(names, folder) {
  return names.filter((n) => /\.test\.[cm]?[jt]sx?$/.test(n)).sort().map((n) => `${folder}/${n}`);
}

/**
 * What the command says last. NOT BUILT while there is no pack code with its builder or no test of the packs; FAIL when the
 * proof build or a test failed, or when no test ran; else PASS.
 * @param {{ code: boolean, files: string[], build: number | null, vitest: number | null, tests: { status: string }[] }} m
 */
export function verdict(m) {
  if (!m.code || m.files.length === 0) {
    return { state: 'NOT BUILT', built: false, why: `${m.code ? '' : `there is no pack code with its builder of the proof build (${PACKS.builder})`}${!m.code && m.files.length === 0 ? ' and ' : ''}${m.files.length === 0 ? `there is no test of the packs (${PACKS.tests}/*.test.ts)` : ''}` };
  }
  if (m.build !== null && m.build !== 0) return { state: 'FAIL', built: true, why: `the proof build ended with exit code ${m.build}` };
  const passed = m.tests.filter((t) => t.status === 'passed').length;
  const failed = m.tests.filter((t) => t.status === 'failed').length;
  const rest = m.tests.length - passed - failed;
  const counts = `${m.tests.length} tests in ${m.files.length} files: ${passed} passed, ${failed} failed, ${rest} did not run`;
  if (m.vitest !== 0) return { state: 'FAIL', built: true, why: `the tests ended with exit code ${m.vitest ?? 'none'}; ${counts}` };
  if (passed === 0) return { state: 'FAIL', built: true, why: `no test ran; ${counts}` };
  return { state: 'PASS', built: true, why: counts };
}

function main() {
  const a = args();
  const git = spawnSync('git', ['rev-parse', 'HEAD'], { cwd: at('.'), encoding: 'utf8' });
  const hasCode = existsSync(at(PACKS.code)) && existsSync(at(PACKS.builder));
  const files = existsSync(at(PACKS.tests)) ? testFiles(readdirSync(at(PACKS.tests)), PACKS.tests) : [];
  const env = { ...process.env, [PACKS.env]: PACKS.on, [PACKS.distEnv]: PACKS.dist, NO_COLOR: '1', FORCE_COLOR: '0' };
  let build = null;
  let vitest = null;
  let tests = [];
  let dist = null;
  const command = `${PACKS.env}=${PACKS.on} ${PACKS.distEnv}=${PACKS.dist} npx vitest run ${PACKS.tests}`;
  mkdirSync(at('out/work/packs'), { recursive: true });
  if (hasCode && files.length) {
    if (!a['no-build']) {
      rmSync(at(PACKS.dist), { recursive: true, force: true });
      console.log(`packs: the proof build, node ${PACKS.builder} --packs ${PACKS.on} --out ${PACKS.dist}`);
      build = spawnSync(process.execPath, [at(PACKS.builder), '--packs', PACKS.on, '--out', PACKS.dist], { cwd: at('.'), stdio: 'inherit', env }).status;
    }
    if (build === null || build === 0) {
      try { dist = distSum(at(PACKS.dist)); } catch { dist = null; }
      rmSync(at(PACKS.report), { force: true });
      console.log(`packs: ${command}`);
      vitest = spawnSync(process.execPath, [at('node_modules', 'vitest', 'vitest.mjs'), 'run', PACKS.tests, '--reporter=default', '--reporter=json', `--outputFile.json=${PACKS.report}`], { cwd: at('.'), stdio: 'inherit', env }).status;
      if (existsSync(at(PACKS.report))) {
        try { tests = testsOf(JSON.parse(readFileSync(at(PACKS.report), 'utf8')), at('.')); } catch { tests = []; }
      }
    }
  }
  const v = verdict({ code: hasCode, files, build, vitest, tests });
  writeFileSync(at(PACKS.record), JSON.stringify({
    made: mt(), commit: git.status === 0 ? git.stdout.trim() : null, built: v.built, state: v.state, why: v.why,
    switch: `${PACKS.env}=${PACKS.on}`, dist: dist && { path: PACKS.dist, files: dist.files, bytes: dist.bytes, sha256: dist.sha256 },
    command, code: vitest, files, tests,
  }, null, 2) + '\n');
  console.log(`packs: ${v.state}. ${v.why}. Record: ${PACKS.record}`);
  return v.state === 'PASS' ? 0 : 1;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/packs.mjs')) process.exit(main());
