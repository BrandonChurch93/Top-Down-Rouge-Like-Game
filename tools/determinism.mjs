// npm run determinism: frame B drawn after frame A equals frame B drawn on a fresh load, byte for byte.
//   --a 37 --b 120     the two frames       --window <name>   one window (default: all four)
// Each window: load, draw A, draw B and keep its PNG; load again in a new page, draw B alone; compare.
// Then (machine check M4): every committed replay (replays/*.json) is played twice headless, each time on
// rules loaded afresh, and the two plays must give equal hashes at every checkpoint and at the end.
//   --replays-only    the replays alone, with no browser      --frames-only    the frames alone
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { args, at, config, mt } from './lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, record, serveDist } from './browser.mjs';
import { windowsOf } from '../src/core/config.mjs';
import { committedReplays, comparePlay, differenceWords, isRefusal, knownWords, openRules, playFile, readReplay } from './lib/replay-run.mjs';

/** The command's words: the ones that take a value, and the ones that are said alone. */
const WORDS = { a: 'value', b: 'value', window: 'value', gpu: 'alone', 'replays-only': 'alone', 'frames-only': 'alone' };
const a = args();
// Before anything is read, built or played: a word that is not the command's is refused.
try {
  knownWords(a, WORDS, { tool: 'npm run determinism', head: 'tools/determinism.mjs' });
} catch (e) {
  console.error(`determinism: ${e.message ?? e}`);
  process.exit(1);
}
const cfg = config();
const windows = windowsOf(cfg);
const names = typeof a.window === 'string' ? [a.window] : cfg.formats.game;
const A = a.a === undefined ? 37 : Number(a.a);
const B = a.b === undefined ? 120 : Number(a.b);
const sha = (b) => createHash('sha256').update(b).digest('hex');

/**
 * Every committed replay played twice, on rules loaded afresh each time. Gives the results and how many failed.
 * PICK (the task lent this file with "extend, keep what it proves today"): with no committed replay nothing
 * is proven, and the line says so; it is no failure of what this command proved before there were replays.
 * tools/replay.mjs, which proves nothing else, fails there.
 */
async function replaysTwice() {
  const files = committedReplays();
  const results = [];
  let failed = 0;
  if (files.length === 0) {
    console.log('determinism: NONE  replays/ and judged/ hold no committed replay: no replay was played twice, so M4 is not proven here.');
    return { results, failed };
  }
  const plays = [];
  // Two loads of the rules: nothing a first play left in a module can reach the second.
  for (let pass = 0; pass < 2; pass++) {
    const rules = await openRules();
    try {
      plays.push(files.map((name) => {
        try {
          return { play: playFile(rules, readReplay(name).replay) };
        } catch (e) {
          return { error: e };
        }
      }));
    } finally {
      await rules.close();
    }
  }
  files.forEach((name, i) => {
    const [first, second] = [plays[0][i], plays[1][i]];
    const error = first.error ?? second.error;
    if (error) {
      failed++;
      results.push({ file: name, equal: false, refused: isRefusal(error) ? error.name : null, error: error.message });
      console.log(`determinism: FAIL  ${name}: ${isRefusal(error) ? `REFUSED (${error.name})` : 'not played'}: ${error.message}`);
      return;
    }
    const same = comparePlay(second.play, first.play);
    const equal = same.equal && first.play.hash === second.play.hash && first.play.steps === second.play.steps;
    if (!equal) failed++;
    results.push({ file: name, equal, steps: first.play.steps, checkpoints: first.play.checkpoints.length, matched: same.matched, hashFirst: first.play.hash, hashSecond: second.play.hash, end: first.play.end });
    console.log(`determinism: ${equal ? 'PASS' : 'FAIL'}  ${name}: two plays of ${first.play.steps} steps ${equal ? `give ${same.matched} equal checkpoint hashes and the end hash ${first.play.hash}` : `DIFFER: ${differenceWords({ ...same, play: second.play }) || `end hash ${first.play.hash} against ${second.play.hash}`}`}`);
  });
  return { results, failed };
}

try {
  if (a['replays-only']) {
    const replays = await replaysTwice();
    mkdirSync(at('out/work/determinism'), { recursive: true });
    writeFileSync(at('out/work/determinism/replays.json'), JSON.stringify(record({ made: mt(), replays: replays.results }), null, 2) + '\n');
    if (replays.results.length) console.log(`determinism: ${replays.failed ? 'FAIL' : 'PASS'}  ${replays.results.length - replays.failed} of ${replays.results.length} committed replays equal over two plays`);
    process.exit(replays.failed ? 1 : 0);
  }
  ensureBuilt();
  const site = await serveDist();
  const { browser, version, drawing } = await launch({ gpu: Boolean(a.gpu) });
  const results = [];
  let failed = 0;
  try {
    for (const name of names) {
      if (!windows[name]) throw new Error(`there is no window "${name}"`);
      const { width, height } = windows[name];
      const first = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
      const afterA = pngBytes(await first.page.evaluate(async ({ A, B }) => {
        await window.showcase.renderFrame(A);
        // A change of the view and back, so the proof also covers state a diagnostic could leave.
        window.showcase.setDiagnostic('standins');
        await window.showcase.renderFrame(A + 1);
        window.showcase.setDiagnostic('none');
        return window.showcase.framePng(B);
      }, { A, B }));
      const frameA = pngBytes(await first.page.evaluate((f) => window.showcase.framePng(f), A));
      await first.close();
      const second = await openPage(browser, site.url, { width, height, mode: 'capture', window: name });
      const alone = pngBytes(await second.page.evaluate((f) => window.showcase.framePng(f), B));
      await second.close();
      const equal = Buffer.compare(afterA, alone) === 0;
      const moves = Buffer.compare(frameA, alone) !== 0;
      if (!equal || !moves) {
        failed++;
        mkdirSync(at('out/work/determinism'), { recursive: true });
        writeFileSync(at(`out/work/determinism/${name}-frame-${B}-after-${A}.png`), afterA);
        writeFileSync(at(`out/work/determinism/${name}-frame-${B}-alone.png`), alone);
      }
      results.push({ window: name, width, height, a: A, b: B, equal, framesDiffer: moves, bytes: alone.length, sha256AfterA: sha(afterA), sha256Alone: sha(alone) });
      console.log(`determinism: ${equal && moves ? 'PASS' : 'FAIL'}  ${name} ${width}x${height}: frame ${B} after frame ${A} ${equal ? 'equals' : 'DIFFERS FROM'} frame ${B} on a fresh load (${alone.length} bytes, sha256 ${sha(alone)}); frame ${A} ${moves ? 'differs from' : 'EQUALS'} frame ${B}`);
    }
  } finally {
    await browser.close();
    await site.close();
  }
  const replays = a['frames-only'] ? { results: [], failed: 0 } : await replaysTwice();
  mkdirSync(at('out/work/determinism'), { recursive: true });
  writeFileSync(at('out/work/determinism/determinism.json'), JSON.stringify(record({ made: mt(), browser: version, drawing, results, replays: replays.results }), null, 2) + '\n');
  console.log(`determinism: ${failed ? 'FAIL' : 'PASS'}  ${results.length - failed} of ${results.length} windows equal byte for byte (browser ${version}, drawn in ${drawing})`);
  if (replays.results.length) console.log(`determinism: ${replays.failed ? 'FAIL' : 'PASS'}  ${replays.results.length - replays.failed} of ${replays.results.length} committed replays equal over two plays`);
  if (failed || replays.failed) process.exit(1);
} catch (e) {
  console.error(`determinism: ${e.message ?? e}`);
  process.exit(1);
}
