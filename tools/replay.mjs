// npm run replay (machine check M4): plays a replay file again headless, under Node, and passes only when
// every checkpoint of the file is met again with the same hash and the run ends the same.
//   node tools/replay.mjs <file or name under replays/> ...     the files to play (none given: every replays/*.json)
//   --fps N[,N...]   also play it as a page drawing N pictures a second would (through the accumulator);
//                    a list plays it at each rate, and every rate must end as the plain play does
//   --all-rates      the same at every picture rate game-plan/STORES.md, section 4, names
//   --twice          play each file twice and compare the two plays at every gate step (what `determinism` does)
//   --json <file>    another place for the record (default out/work/replay/replay.json)
//   --part k/n       play the k-th of n parts of the list and no other ride (tools/lib/replay-run.mjs, partsOf):
//                    for a machine that plays a part; its record lies beside the whole's, named by its part
//   --jobs n         play the list in n processes of this command at once, each a part, and gather their
//                    records into the whole's: the lines and the record are the plain run's
// A replay of another data set or another file format is refused by name and counts as a failure, not a play.
// The exit code is 0 only when every file passed and at least one was played.
import { relative } from 'node:path';
import { args, at, mt, writeJson } from './lib.mjs';
import {
  checkFile, committedReplays, comparePlay, differenceWords, gatherParts, isRefusal, jobsAsked, knownWords, openRules, partAsked, partRecord, partsOf,
  pictureRates, playFile, playParts, readReplay, ridesWithSteps, shownName,
} from './lib/replay-run.mjs';
import { refuseDataOnDisk } from './lib/judged-data.mjs';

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
  const base = checkFile(rules, replay, { modules, traceSteps: twice });
  let pass = base.equal;
  lines.push({ proof: 'checkpoints', pass: base.equal, words: base.equal ? `${base.matched} of ${base.checkpoints} checkpoints equal, the end equal` : differenceWords(base) });
  if (twice) {
    const again = playFile(rules, replay, { modules });
    const same = comparePlay(again, base.play);
    if (!same.stepCheck) throw new Error('No paired step hashes for the second play.');
    const equal = same.equal && again.hash === base.play.hash && again.steps === base.play.steps;
    pass &&= equal;
    lines.push({ proof: 'twice', pass: equal, words: equal ? `two plays match at all ${same.stepCheck.matched} steps and give ${again.checkpoints.length} equal checkpoints and the end hash ${again.hash}` : `two plays differ: ${differenceWords({ ...same, play: again }) || `end hash ${again.hash} against ${base.play.hash}`}` });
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
export const WORDS = { fps: 'value', json: 'value', twice: 'alone', 'all-rates': 'alone', part: 'value', jobs: 'value' };

/**
 * The lines the command says of one ride, from its result as the record keeps it: so a run in parts says of
 * each ride what the part that played it would have said, word for word.
 * @param {any} result
 * @returns {string[]}
 */
export function resultLines(result) {
  if (result.error !== undefined) return [`replay: FAIL  ${result.file}: ${result.refused ? `REFUSED (${result.refused})` : 'not played'}: ${result.error}`];
  const end = result.end ? `${result.end.route} at tick ${result.end.tick}` : 'no end recorded';
  return [
    `replay: ${result.pass ? 'PASS' : 'FAIL'}  ${result.file}: ${result.steps} steps, ${result.checkpoints} checkpoints, ${end}, end hash ${result.hash}`,
    ...result.lines.map((line) => `replay:   ${line.pass ? 'pass' : 'FAIL'}  ${line.proof}: ${line.words}`),
  ];
}

async function main() {
  // Here and not where the words are read above: tools/rates.mjs and the tests load this file for its
  // exports, with words of their own. Before anything is played: a word that is not the command's is refused.
  knownWords(a, WORDS, { tool: 'npm run replay', bare: Infinity, head: 'tools/replay.mjs' });
  // Then, before a ride is played, drawn or stored: the data on disk is the data set the MANIFEST names, or
  // the command ends here with NOT JUDGED (row O2013; tools/lib/judged-data.mjs).
  refuseDataOnDisk();
  const part = partAsked(a.part);
  const jobs = jobsAsked(a.jobs, part);
  const { rates, from } = ratesAsked();
  const named = a._.length ? a._ : committedReplays();
  // PICK (kit/05-ARCHITECTURE.md l.63 gives the command and not what it says with nothing to play): it fails,
  // since nothing was proven; tools/determinism.mjs, which proves more than replays, does not.
  if (named.length === 0) {
    console.error('replay: FAIL  no replay file was named and replays/ and judged/ hold none: nothing was played, so nothing is proven.');
    return 1;
  }
  const ratesSaid = from && rates.length ? `replay: the picture rates ${rates.join(', ')} are from ${from}` : null;
  const ended = (results, failed, record, of) => {
    console.log(`replay: ${failed ? 'FAIL' : 'PASS'}  ${of}${results.length - failed} of ${results.length} replays equal at every checkpoint and at the end${rates.length ? `, and at ${rates.join(', ')} pictures a second` : ''}; record: ${record}`);
    return failed ? 1 : 0;
  };
  // In parts, at once: this command started once a part (never more parts than rides), their records gathered.
  const parts = Math.min(jobs, named.length);
  if (parts > 1) {
    const words = [...named, ...(a.twice ? ['--twice'] : []), ...(a['all-rates'] ? ['--all-rates'] : a.fps !== undefined ? ['--fps', String(a.fps)] : []), '--json', out];
    const records = await playParts({ tool: 'tools/replay.mjs', words, of: parts, whole: out, say: (line) => console.error(`replay: ${line}`) });
    const results = gatherParts(named.map(shownName), records.map((r) => r.results));
    const hashes = [...new Set(records.filter((r) => r.results.length).map((r) => r.dataHash))];
    if (hashes.length !== 1) throw new Error(`The parts played on ${hashes.length} data sets (${hashes.join(', ')}): they are not parts of one run.`);
    if (ratesSaid) console.log(ratesSaid);
    for (const result of results) for (const line of resultLines(result)) console.log(line);
    writeJson(out, { made: mt(), dataHash: hashes[0], rates, ratesFrom: from, jobs: parts, results });
    return ended(results, results.filter((r) => !r.pass).length, out, '');
  }
  const files = part === null ? named : partsOf(ridesWithSteps(named), part.of)[part.part - 1];
  const record = part === null ? out : partRecord(out, part);
  const of = part === null ? '' : `part ${part.part} of ${part.of}: `;
  // A part that holds no ride (fewer rides than parts) proves nothing and fails nothing: the whole is the parts together.
  if (part !== null && files.length === 0) {
    console.log(`replay: NONE  part ${part.part} of ${part.of} holds no replay: this part played nothing; record: ${record}`);
    writeJson(record, { made: mt(), part, dataHash: null, rates, ratesFrom: from, results: [] });
    return 0;
  }
  const rules = await openRules();
  const results = [];
  let failed = 0;
  try {
    if (ratesSaid) console.log(ratesSaid);
    for (const name of files) {
      let shown = name;
      try {
        const { path, replay } = readReplay(name);
        shown = relative(at('.'), path);
        const result = proveFile(rules, replay, { rates, twice: Boolean(a.twice) });
        if (!result.pass) failed++;
        results.push({ file: shown, ...result });
      } catch (e) {
        failed++;
        const refused = isRefusal(e);
        results.push({ file: shown, pass: false, refused: refused ? e.name : null, error: e.message });
      }
      for (const line of resultLines(results.at(-1))) console.log(line);
    }
  } finally {
    await rules.close();
  }
  writeJson(record, { made: mt(), ...(part === null ? {} : { part }), dataHash: rules.data.hash, rates, ratesFrom: from, results });
  return ended(results, failed, record, of);
}

if (process.argv[1] && at(process.argv[1]) === at('tools/replay.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`replay: ${e.message ?? e}`);
    process.exit(1);
  });
}
