// npm run determinism: frame B drawn after frame A equals frame B drawn on a fresh load, byte for byte.
//   --a 37 --b 120     the two frames       --window <name>   one window (default: all four)
// Each window: load, draw A, draw B and keep its PNG; load again in a new page, draw B alone; compare.
// Then (machine check M4): every committed replay (replays/*.json) is played twice headless, each time on
// rules loaded afresh, and the two plays must give equal hashes at every checkpoint and at the end.
//   --replays-only    the replays alone, with no browser      --frames-only    the frames alone
// And where asked (the mapper's row O308; kit/09-QA-GAUNTLET.md H8, "so every film frame can be drawn again"):
// a stored ride's picture at a step of its own, drawn twice, each time in a browser launched afresh, and the
// two files compared byte for byte; the picture of an earlier step must be another.
//   --stills          after the rest, every committed ride of replays/ drawn so
//   --stills-only     that alone        --replay <file>   one ride (a path, or a name under replays/)
//   --tick <n>        the step drawn (default: the step of the ride's middle checkpoint)
// PICK (the row names no place in the command; the gate reads `--replays-only` and its time is not mine to
// lengthen): the stills are drawn under their own word and not in the plain run. To undo: one line below.
// PICK (the rides of judged/ are drawn at 37 places by the judged views, tools/views.mjs, whose sums are held
// run against run): the leg takes the riders' rides of replays/ alone unless `--replay` names another.
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { basename, relative } from 'node:path';
import { args, at, config, mt } from './lib.mjs';
import { ensureBuilt, launch, openPage, pngBytes, record, serveDist } from './browser.mjs';
import { windowsOf } from '../src/core/config.mjs';
import { REPLAY_DIR, committedReplays, comparePlay, differenceWords, isRefusal, knownWords, openRules, playFile, readReplay } from './lib/replay-run.mjs';
import { configWindows, isCommitted, rideWindow, twicePlaces, twiceVerdict, twiceWords } from './lib/views-read.mjs';

/** The command's words: the ones that take a value, and the ones that are said alone. */
const WORDS = { a: 'value', b: 'value', window: 'value', gpu: 'alone', 'replays-only': 'alone', 'frames-only': 'alone', stills: 'alone', 'stills-only': 'alone', replay: 'value', tick: 'value' };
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

/** The folder of the stills drawn twice: kept where a ride fails, thrown away where it passes. */
const STILLS_OUT = 'out/work/determinism/stills';

/**
 * A stored ride's picture at a step, drawn twice, each time in a browser launched afresh (the engine of the
 * judged views, tools/views.mjs, writeWindow: the page loads the ride, steps to the place and meets the
 * file's checkpoints on the way), and the two files compared byte for byte. The first browser draws the
 * picture of an earlier checkpoint on its way, which must be another. Gives the results and how many failed.
 */
async function stillsTwice() {
  const files = typeof a.replay === 'string' ? [a.replay] : committedReplays([REPLAY_DIR]);
  const results = [];
  let failed = 0;
  if (files.length === 0) {
    console.log(`determinism: NONE  ${REPLAY_DIR}/ holds no committed replay: no picture of a stored ride was drawn twice.`);
    return { results, failed, browser: null, drawing: null };
  }
  const asked = a.tick === undefined ? null : Number(a.tick);
  const { headlessHashes, writeWindow } = await import('./views.mjs');
  const { windowsAsked } = await import('./lib/game-page.mjs');
  ensureBuilt();
  const site = await serveDist();
  const rules = await openRules();
  const hz = rules.data.stepHz;
  const headless = headlessHashes(rules);
  let version = null;
  let drawing = null;
  mkdirSync(at(STILLS_OUT), { recursive: true });
  try {
    for (const name of files) {
      let file = name;
      const kept = [];
      try {
        const read = readReplay(name);
        const found = { path: relative(at('.'), read.path), replay: read.replay };
        file = found.path;
        rules.sim.refuseReplay(found.replay, rules.data);
        const [window] = windowsAsked([rideWindow(found.replay, configWindows(cfg))], cfg);
        const { at: step, before } = twicePlaces(found.replay, asked);
        const stem = basename(found.path).replace(/\.json$/, '');
        const job = (tick, word) => ({ replay: found, anyWindow: false, file: `${stem}-s${tick}-${word}.png`, entry: { name: `${stem}-s${tick}-${word}`, kind: 'still', view: { tick, clock: 'step', window: window.name } } });
        // Two browsers, one after another: nothing the first drew can reach the second.
        const drawn = [];
        for (const jobs of [[job(before, 'before'), job(step, 'first')], [job(step, 'again')]]) {
          const launched = await launch({ gpu: Boolean(a.gpu) });
          [version, drawing] = [launched.version, launched.drawing];
          try {
            drawn.push(...await writeWindow(launched.browser, site.url, window, jobs, hz, hz, STILLS_OUT, false, headless));
          } finally {
            await launched.browser.close();
          }
        }
        kept.push(...drawn.filter((r) => !r.fault).map((r) => r.file));
        const fault = drawn.find((r) => r.fault);
        if (fault) throw new Error(`${fault.name} was not drawn: ${fault.fault}`);
        const [early, first, again] = ['before', 'first', 'again'].map((word) => readFileSync(at(drawn.find((r) => r.name.endsWith(`-${word}`)).file)));
        const verdict = twiceVerdict({ first, again, before: early });
        const result = { file, committed: isCommitted(file), window: window.name, width: window.width, height: window.height, at: step, before, ...verdict, bytes: first.length, sha256: sha(first), sha256Again: sha(again), sha256Before: sha(early), seconds: drawn.reduce((n, r) => n + (r.seconds ?? 0) + (r.openSeconds ?? 0), 0) };
        results.push(result);
        if (!verdict.pass) failed++;
        // A ride that passes leaves no file; one that fails keeps its three pictures for the eye.
        else for (const f of kept) rmSync(at(f), { force: true });
        console.log(`determinism: ${verdict.pass ? 'PASS' : 'FAIL'}  ${twiceWords(result)}${verdict.pass ? '' : `; kept: ${kept.join(', ')}`}`);
      } catch (e) {
        failed++;
        results.push({ file, pass: false, refused: isRefusal(e) ? e.name : null, error: String(e.message ?? e).split('\n')[0], kept });
        console.log(`determinism: FAIL  ${file}: ${isRefusal(e) ? `REFUSED (${e.name})` : 'not drawn twice'}: ${String(e.message ?? e).split('\n')[0]}`);
      }
    }
  } finally {
    await rules.close();
    await site.close();
  }
  return { results, failed, browser: version, drawing };
}

/** The stills' record and their last line; gives how many failed. */
function stillsSaid(stills) {
  mkdirSync(at('out/work/determinism'), { recursive: true });
  writeFileSync(at('out/work/determinism/stills.json'), JSON.stringify(record({ made: mt(), browser: stills.browser, drawing: stills.drawing, stills: stills.results }), null, 2) + '\n');
  if (stills.results.length) console.log(`determinism: ${stills.failed ? 'FAIL' : 'PASS'}  ${stills.results.length - stills.failed} of ${stills.results.length} stored rides give the same picture twice, byte for byte, each drawn in a browser launched afresh${stills.browser === null ? '' : ` (browser ${stills.browser}, drawn in ${stills.drawing})`}`);
  return stills.failed;
}

try {
  if (a['stills-only']) process.exit(stillsSaid(await stillsTwice()) ? 1 : 0);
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
  // To undo the first PICK of the head: `a.stills` here becomes `true`.
  const stillsFailed = a.stills ? stillsSaid(await stillsTwice()) : 0;
  if (failed || replays.failed || stillsFailed) process.exit(1);
} catch (e) {
  console.error(`determinism: ${e.message ?? e}`);
  process.exit(1);
}
