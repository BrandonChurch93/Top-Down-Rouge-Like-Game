// npm run replay (machine check M4): plays a replay file again headless, under Node, and passes only when
// every checkpoint of the file is met again with the same hash and the run ends the same.
//   node tools/replay.mjs <file or name under replays/> ...     the files to play (none given: every replays/*.json)
//   --fps N[,N...]   also play it as a page drawing N pictures a second would (through the accumulator);
//                    a list plays it at each rate, and every rate must end as the plain play does
//   --all-rates      the same at every picture rate game-plan/STORES.md, section 4, names
//   --twice          play each file twice and compare the two plays (what `determinism` does)
//   --json <file>    another place for the record (default out/work/replay/replay.json)
// A replay of another data set or another file format is refused by name and counts as a failure, not a play.
// The exit code is 0 only when every file passed and at least one was played.
import { relative } from 'node:path';
import { args, at, mt, writeJson } from './lib.mjs';
import {
  checkFile, committedReplays, comparePlay, differenceWords, isRefusal, knownWords, openRules, pictureRates, playFile, readReplay,
} from './lib/replay-run.mjs';

const a = args();
// --twice and --all-rates take no value: a file named right after one of them is a file to play (so that
// `npm run replay -- <file>`, whose script ends with the two flags, plays that file and not replays/).
for (const flag of ['twice', 'all-rates']) {
  if (typeof a[flag] === 'string') { a._.unshift(a[flag]); a[flag] = true; }
}
const out = typeof a.json === 'string' ? a.json : 'out/work/replay/replay.json';

function ratesAsked() {
  if (a['all-rates']) {
    const found = pictureRates();
    return { rates: found.rates, from: `${found.file}:${found.line} ("${found.words}")` };
  }
  if (a.fps === undefined) return { rates: [], from: null };
  return { rates: ratesOf(a.fps), from: '--fps' };
}

/**
 * The picture rates `--fps` names: one number above 0, or several with commas between (`--fps 30,60,120`),
 * each once. Throws by name on anything else.
 * @param {unknown} given
 */
export function ratesOf(given) {
  const parts = typeof given === 'string' || typeof given === 'number' ? String(given).split(',').map((p) => p.trim()) : [];
  const rates = parts.map((p) => (p === '' ? NaN : Number(p)));
  if (rates.length === 0 || rates.some((fps) => !(fps > 0) || !Number.isFinite(fps))) throw new Error('--fps is a number above 0, or several with commas between (--fps 30,60,120).');
  return [...new Set(rates)];
}

/**
 * Every proof of one file. Gives its record; `pass` is the whole of it.
 * @param {object} rules
 * @param {object} replay
 * @param {{ rates?: number[], twice?: boolean, modules?: (() => object) | null }} [options]
 */
export function proveFile(rules, replay, options = {}) {
  const rates = options.rates ?? [];
  const twice = options.twice ?? false;
  const modules = options.modules ?? null;
  const lines = [];
  const base = checkFile(rules, replay, { modules });
  let pass = base.equal;
  lines.push({ proof: 'checkpoints', pass: base.equal, words: base.equal ? `${base.matched} of ${base.checkpoints} checkpoints equal, the end equal` : differenceWords(base) });
  if (twice) {
    const again = playFile(rules, replay, { modules });
    const same = comparePlay(again, base.play);
    const equal = same.equal && again.hash === base.play.hash;
    pass &&= equal;
    lines.push({ proof: 'twice', pass: equal, words: equal ? `two plays give ${again.checkpoints.length} equal checkpoints and the end hash ${again.hash}` : `two plays differ: ${differenceWords({ ...same, play: again }) || `end hash ${again.hash} against ${base.play.hash}`}` });
  }
  const byRate = [];
  for (const fps of rates) {
    const check = checkFile(rules, replay, { fps, modules });
    const equal = check.equal && check.play.hash === base.play.hash && check.play.steps === base.play.steps;
    pass &&= equal;
    byRate.push({ fps, frames: check.play.frames, mostStepsInAFrame: check.play.mostStepsInAFrame, hash: check.play.hash, equal });
    lines.push({
      proof: `${fps} pictures a second`, pass: equal,
      words: equal
        ? `${check.play.frames} pictures (at most ${check.play.mostStepsInAFrame} steps in one) end the same: hash ${check.play.hash}`
        : `ends differently: ${differenceWords(check) || `end hash ${check.play.hash} against ${base.play.hash}`}`,
    });
  }
  return { pass, lines, steps: base.play.steps, tick: base.play.tick, hash: base.play.hash, end: base.play.end, checkpoints: base.checkpoints, byRate };
}

/**
 * The command's words: the ones that take a value, and the ones that are said alone (a file named right
 * after one of those is a file to play: the lines above). Every bare word is a file to play.
 */
export const WORDS = { fps: 'value', json: 'value', twice: 'alone', 'all-rates': 'alone' };

async function main() {
  // Here and not where the words are read above: tools/rates.mjs and the tests load this file for its
  // exports, with words of their own. Before anything is played: a word that is not the command's is refused.
  knownWords(a, WORDS, { tool: 'npm run replay', bare: Infinity, head: 'tools/replay.mjs' });
  const { rates, from } = ratesAsked();
  const files = a._.length ? a._ : committedReplays();
  // PICK (kit/05-ARCHITECTURE.md l.63 gives the command and not what it says with nothing to play): it fails,
  // since nothing was proven; tools/determinism.mjs, which proves more than replays, does not.
  if (files.length === 0) {
    console.error('replay: FAIL  no replay file was named and replays/ and judged/ hold none: nothing was played, so nothing is proven.');
    return 1;
  }
  const rules = await openRules();
  const results = [];
  let failed = 0;
  try {
    if (from && rates.length) console.log(`replay: the picture rates ${rates.join(', ')} are from ${from}`);
    for (const name of files) {
      let shown = name;
      try {
        const { path, replay } = readReplay(name);
        shown = relative(at('.'), path);
        const result = proveFile(rules, replay, { rates, twice: Boolean(a.twice) });
        if (!result.pass) failed++;
        results.push({ file: shown, ...result });
        const end = result.end ? `${result.end.route} at tick ${result.end.tick}` : 'no end recorded';
        console.log(`replay: ${result.pass ? 'PASS' : 'FAIL'}  ${shown}: ${result.steps} steps, ${result.checkpoints} checkpoints, ${end}, end hash ${result.hash}`);
        for (const line of result.lines) console.log(`replay:   ${line.pass ? 'pass' : 'FAIL'}  ${line.proof}: ${line.words}`);
      } catch (e) {
        failed++;
        const refused = isRefusal(e);
        results.push({ file: shown, pass: false, refused: refused ? e.name : null, error: e.message });
        console.log(`replay: FAIL  ${shown}: ${refused ? `REFUSED (${e.name})` : 'not played'}: ${e.message}`);
      }
    }
  } finally {
    await rules.close();
  }
  writeJson(out, { made: mt(), dataHash: rules.data.hash, rates, ratesFrom: from, results });
  console.log(`replay: ${failed ? 'FAIL' : 'PASS'}  ${results.length - failed} of ${results.length} replays equal at every checkpoint and at the end${rates.length ? `, and at ${rates.join(', ')} pictures a second` : ''}; record: ${out}`);
  return failed ? 1 : 0;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/replay.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`replay: ${e.message ?? e}`);
    process.exit(1);
  });
}
