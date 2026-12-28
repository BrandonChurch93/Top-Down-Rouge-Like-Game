// npm run status: gathers the files of a status into out/work/status/<stamp>/.
//   - the newest stills (out/work/stills/ and the kept stills under out/), each as a copy whose
//     longest edge is at most --edge pixels, named by the house rule
//     "Dusk Knight - Screenshot NN - <What> - WxH.png", with numbers that go on from the highest
//     number in kit/PROGRESS.md, Latest pictures;
//   - STATUS.txt, a draft of the status text in the format of kit/shared/status.md, filled from
//     kit/PROGRESS.md (the Phases table), kit/CLOCK.json (the hours of the game and of the film
//     apart, the score line) and config/showcase.json;
//   - status.json, the record of what was gathered.
// It never waits for a render, and it writes the address of a working copy nowhere: the repo is
// public, so that address is put into the message by the lead's hand.
//
//   npm run status                    as many stills as kit/shared/status.md asks for at most
//   npm run status -- --edge 1600     the longest edge of each copy, in pixels
//   npm run status -- --count 3       how many stills
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { basename, join, relative, sep } from 'node:path';
import { args, at, config, mt, unitsTable } from './lib.mjs';
import { imageSize } from './hostcheck.mjs';
import { addressesNotAllowed, draftStatus, fitEdge, longestWindowEdge, nextScreenshotNumber, phasesTable, picturesAsked, screenshotName, section, whatOf } from './status-lib.mjs';

const say = (s) => console.log(`status: ${s}`);
const sha256 = (b) => createHash('sha256').update(b).digest('hex');
function git(...a) {
  const r = spawnSync('git', a, { cwd: at('.'), encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

/** Every PNG still: out/work/stills/ and the kept ones under out/ (all of out/ but out/work/). */
function stills() {
  const found = [];
  const walk = (dir) => {
    if (!existsSync(dir)) return;
    for (const name of readdirSync(dir).sort()) {
      const p = join(dir, name);
      const rel = relative(at('.'), p).split(sep).join('/');
      if (statSync(p).isDirectory()) { if (rel !== 'out/work') walk(p); continue; }
      if (/\.png$/i.test(name)) found.push(p);
    }
  };
  walk(at('out'));
  walk(at('out', 'work', 'stills'));
  return found.map((file) => {
    const bytes = readFileSync(file);
    let record = null;
    if (existsSync(`${file}.json`)) { try { record = JSON.parse(readFileSync(`${file}.json`, 'utf8')); } catch { /* not a record */ } }
    return { file, rel: relative(at('.'), file).split(sep).join('/'), bytes, sha256: sha256(bytes), mtimeMs: statSync(file).mtimeMs, size: imageSize(bytes), record };
  }).filter((s) => s.size);
}

async function main() {
  const a = args();
  const cfg = config();
  const progress = readFileSync(at(cfg.paths.progress), 'utf8');
  const clock = JSON.parse(readFileSync(at(cfg.paths.clock), 'utf8'));
  const asked = picturesAsked(readFileSync(at(cfg.paths.shared, 'status.md'), 'utf8'));
  const count = a.count === undefined ? asked.max : Number(a.count);
  if (!Number.isInteger(count) || count < 0) { console.error('status: --count is a whole number from 0 up.'); process.exit(1); }
  const defaultEdge = longestWindowEdge(cfg);
  const edge = a.edge === undefined ? defaultEdge : Number(a.edge);
  if (!Number.isInteger(edge) || edge < 1) { console.error('status: --edge is a whole number of pixels from 1 up.'); process.exit(1); }

  // The newest first; one picture once (a kept still and its working copy are the same bytes).
  const seen = new Set();
  const newest = stills().sort((x, y) => y.mtimeMs - x.mtimeMs || x.rel.localeCompare(y.rel)).filter((s) => !seen.has(s.sha256) && seen.add(s.sha256)).slice(0, count);

  const now = new Date();
  const stamp = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Boise', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }).format(now).replace(' ', '-').replace(/:/g, '') + '-MT';
  let outRel = `${cfg.paths.work}status/${stamp}`;
  for (let i = 2; existsSync(at(outRel)); i++) outRel = `${cfg.paths.work}status/${stamp}-${i}`; // two runs in one second
  mkdirSync(at(outRel), { recursive: true });

  say(`longest edge of a copy: at most ${edge} px (${a.edge === undefined ? "a tool's number, not the plan's: the longest edge of the largest window of the config; a still is never made larger than it is; change it with --edge" : 'given with --edge'})`);
  say(`stills: ${newest.length} gathered (kit/shared/status.md asks for ${asked.min} to ${asked.max}; ${a.count === undefined ? 'the most it asks for' : 'given with --count'})`);
  if (newest.length < asked.min) say(`NOTE: fewer stills exist than a status carries (${asked.min} at the least). Make more with npm run still.`);

  let n = nextScreenshotNumber(progress);
  say(`numbers go on from ${cfg.paths.progress}, Latest pictures: the highest there is ${n - 1}, so the first here is ${String(n).padStart(2, '0')}`);
  let scaler = null;
  const files = [];
  try {
    for (const s of newest) {
      const fit = fitEdge(s.size.width, s.size.height, edge);
      let bytes = s.bytes;
      if (fit.scaled || s.size.type !== 'png') {
        if (!scaler) { const { openScaler } = await import('./status-pictures.mjs'); scaler = await openScaler(); }
        bytes = await scaler.scale(s.bytes, s.size.type, fit.width, fit.height, 'png');
      }
      const name = screenshotName(cfg.export.files.screenshot, n++, whatOf(basename(s.file), s.record, cfg.windows), fit.width, fit.height);
      if (fit.scaled) writeFileSync(at(outRel, name), bytes);
      else copyFileSync(s.file, at(outRel, name));
      files.push({ name, from: s.rel, fromSha256: s.sha256, fromSize: `${s.size.width}x${s.size.height}`, width: fit.width, height: fit.height, scaled: fit.scaled, bytes: bytes.length, sha256: sha256(bytes), record: s.record ? `${s.rel}.json` : null });
    }
  } finally {
    if (scaler) await scaler.close();
  }

  // The draft of the status text.
  const phases = phasesTable(progress);
  const statusLines = section(progress, 'Status');
  const phaseNow = Number((statusLines.match(/^- Phase:\s*(\d+)/m) ?? [])[1] ?? clock.build?.phase ?? 0);
  const working = (statusLines.match(/^- Working copy for his play:\s*(.*)$/m) ?? [])[1] ?? 'none';
  const workingCopyUp = !/^none\b/i.test(working.trim());
  const since = clock.lastStatusAt ?? null;
  const landed = since ? (git('log', `--since=${since}`, '--no-merges', '--format=%s', 'HEAD') ?? '').split('\n').filter(Boolean) : [];
  const text = draftStatus({
    time: mt(now), phases, currentPhase: phaseNow, files: files.map((f) => f.name), clock, units: unitsTable(), cfg,
    commit: git('rev-parse', '--short', 'HEAD'), branch: git('rev-parse', '--abbrev-ref', 'HEAD') ?? cfg.repo.branch, workingCopyUp, landed,
  });
  // The repo is public: no address but the config's own live address and review pages may stand in the draft.
  const notAllowed = addressesNotAllowed(text, [cfg.hosting?.liveAddress, cfg.hosting?.workingReviewPage, cfg.hosting?.publicReviewPage]);
  if (notAllowed.length) {
    console.error(`status: FAIL. The draft would hold ${notAllowed.length} address${notAllowed.length === 1 ? '' : 'es'} that the config does not name (${notAllowed.map((f) => `line ${f.line}`).join(', ')}). Nothing was written.`);
    process.exit(1);
  }
  writeFileSync(at(outRel, 'STATUS.txt'), text);
  const dirty = git('status', '--porcelain', '--untracked-files=no');
  writeFileSync(at(outRel, 'status.json'), JSON.stringify({
    made: mt(now),
    record: { commit: git('rev-parse', 'HEAD'), dirty: dirty === null ? null : dirty.length > 0, node: process.version, platform: process.platform, arch: process.arch, browser: scaler ? scaler.browser : null },
    edge, edgeIs: a.edge === undefined ? "a tool's number: the longest edge of the largest window of the config" : 'given with --edge',
    picturesAsked: asked, phase: phaseNow, workingCopyUp, liveAddress: cfg.hosting?.liveAddress ?? null,
    files, draft: 'STATUS.txt',
  }, null, 2) + '\n');

  say(`files in ${outRel}/:`);
  for (const f of files) say(`  ${f.name}  ${f.bytes} bytes  from ${f.from} (${f.fromSize}${f.scaled ? ', made smaller' : ', its own size, the same bytes'})`);
  say('  STATUS.txt  the draft of the status text (kit/shared/status.md); what stands in <angle brackets> is the lead\'s to write');
  say('  status.json  the record');
  say(`the live address: ${cfg.hosting?.liveAddress ?? 'none yet'}; a working copy for his play: ${workingCopyUp ? 'up' : 'none up'}. Its address is written in no file: the lead puts it into the message by hand.`);
  say('nothing was written to a tracked folder, and no render was waited for.');
}

main().catch((e) => { console.error(`status: ${e.message ?? e}`); process.exit(1); });
