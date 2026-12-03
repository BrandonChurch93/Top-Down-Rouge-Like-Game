// The views of the judged list (kit/07-QUALITY-BAR.md l.95 to l.110): a unit is judged on fixed stills and
// one fixed clip, set by name under the unit in config/showcase.json (`units.<id>.views`). This command
// takes a unit's id and writes a file for each of its views from the committed replay: a PNG a still, an
// MP4 the clip (four stills and a clip as the config holds a unit today: five files).
//
//   node tools/views.mjs <unit>                       the unit's views, to out/work/views/<unit>/
//   node tools/views.mjs <unit> --only still2,clip    these views only
//   node tools/views.mjs <unit> --views <file.json>   the views from a file of the same form as `views` in the
//                                                     config (a trial of views before they are set there)
//   node tools/views.mjs --moments <replay>           no browser: the moments of a replay a view can be set at,
//                                                     each with its second, and the second of the fullest field
//   --out <dir>        another folder for the files
//   --fps N            the clip's pictures a second (default: one a step of the rules)
//   --keep-frames      keep the clip's pictures beside it (clip-frames/)
//   --gpu              draw on the graphics card, not in software
//
// A view of a run: the replay is loaded in the game's page at the view's window, stepped to the view's
// second, and the picture is the game's own (window.showcase.loadReplay, toTick, gamePng); every checkpoint
// passed on the way is compared with the file's. A view may name a screen and a moment in the place of a
// seed, a level and a second; it is opened as the walk opens it. The record is <out>/views.json.
//
// The command fails (exit 1) when a view is not set, when its replay is refused, not found or not committed,
// when the page does not meet the replay's checkpoints, or when a file could not be written.
import { spawnSync } from 'node:child_process';
import { mkdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { relative } from 'node:path';
import { args, at, mt, readJson, writeJson } from './lib.mjs';
import { ensureBuilt, launch, record, serveDist } from './browser.mjs';
import { call, keepStill, openGamePage, sha256, windowsAsked } from './lib/game-page.mjs';
import { isRefusal, openRules, readReplay } from './lib/replay-run.mjs';
import {
  CLIP, CONFIG, clipPictures, configWindows, isCommitted, replayMoments, replayOfView, secondOfStep, stepOfSecond,
  unitViews, viewFile, viewLacks, viewsOf,
} from './lib/views-read.mjs';

export const OUT = 'out/work/views';
const NEEDS = ['loadReplay', 'toTick', 'checkReplay', 'openScreen', 'screen', 'layout', 'run', 'gamePng'];
const FRAMES = 'clip-frames';
/**
 * The clip's file: H.264 in an MP4, which plays in every browser the review page meets.
 * PICK (kit/07-QUALITY-BAR.md l.97 fixes a clip and names no file format): this one. The quality word below
 * is the encoder's own scale (lower is nearer the pictures); a picture with an odd side gets one line of
 * black, since this format holds even sides only. The pictures themselves are kept with --keep-frames.
 */
const ENCODER = { program: 'ffmpeg', codec: 'libx264', pixels: 'yuv420p', quality: '18', even: 'pad=ceil(iw/2)*2:ceil(ih/2)*2' };

const list = (value) => (typeof value === 'string' ? value.split(',').map((s) => s.trim()).filter(Boolean) : null);
const fileHash = (path) => sha256(readFileSync(at(path)));

/** Whether the machine has the encoder; the words of its version when it has. */
export function encoderFound() {
  const r = spawnSync(ENCODER.program, ['-version'], { encoding: 'utf8' });
  return r.status === 0 ? r.stdout.split('\n')[0] : null;
}

/** The pictures of a folder made into the clip. Throws with the encoder's last words when it fails. */
function encode(framesDir, fps, file) {
  const r = spawnSync(ENCODER.program, ['-y', '-loglevel', 'error', '-framerate', String(fps), '-i', at(framesDir, 'frame-%05d.png'),
    '-vf', ENCODER.even, '-c:v', ENCODER.codec, '-pix_fmt', ENCODER.pixels, '-crf', ENCODER.quality, '-movflags', '+faststart', at(file)], { encoding: 'utf8' });
  if (r.status !== 0) throw new Error(`the encoder failed: ${(r.stderr || r.error?.message || '').trim().split('\n').slice(-2).join(' ')}`);
}

/** The moments of a replay, printed: its checkpoints and, from one play headless, the second of the fullest field. */
async function moments(name) {
  const { path, replay } = readReplay(name);
  const rules = await openRules();
  try {
    const hz = rules.data.stepHz;
    const found = replayMoments(replay, hz);
    console.log(`views: ${relative(at("."), path)}: seed ${replay.seed} of ${replay.start.level}, cap row ${replay.capRow}, view ${replay.start.view ? `${replay.start.view.w} by ${replay.start.view.h}` : 'not given'}, ${found.steps} steps (${found.lengthSeconds.toFixed(2)} s on the steps' clock), end ${found.end ? found.end.route : 'not recorded'}`);
    for (const m of found.moments) console.log(`views:   second ${m.second.toFixed(2).padStart(8)}  step ${String(m.step).padStart(6)}  ${m.why}`);
    console.log(`views:   and ${found.plainCheckpoints} checkpoints of plain play`);
    // The fullest field: the step at which the most bodies stand, by one play of the file.
    const inputs = new Map();
    for (const input of replay.inputs) { if (!inputs.has(input.tick)) inputs.set(input.tick, []); inputs.get(input.tick).push(input); }
    rules.sim.refuseReplay(replay, rules.data);
    const run = rules.sim.createSim(replay.start, replay.seed, replay.capRow, rules.sim.buildModules(), { data: rules.data, buildCommit: replay.buildCommit ?? '' });
    let most = { bodies: -1, step: 0 };
    for (let step = 0; step < replay.steps; step++) {
      run.step(inputs.get(step) ?? []);
      const bodies = run.state.enemies.length;
      if (bodies > most.bodies) most = { bodies, step: step + 1 };
    }
    console.log(`views:   the fullest field: ${most.bodies} bodies at second ${secondOfStep(most.step, hz).toFixed(2)} (step ${most.step})`);
    return 0;
  } finally {
    await rules.close();
  }
}

/**
 * The views of one window, written. `jobs`: [{ entry, replay: { path, replay } | null }], of this window.
 * Gives a record a view; a view that could not be written carries `fault`.
 */
async function writeWindow(browser, baseUrl, window, jobs, hz, fps, out, keepFrames) {
  const done = [];
  let opened;
  try {
    opened = await openGamePage(browser, baseUrl, window, { needs: NEEDS });
  } catch (e) {
    return jobs.map((j) => ({ name: j.entry.name, kind: j.entry.kind, window: window.name, fault: String(e.message ?? e).split('\n')[0] }));
  }
  try {
    const layout = await call(opened.page, 'layout');
    // The views of one replay in the order of their seconds, so the page steps one way only; screens last.
    const order = [...jobs].sort((a, b) => (a.replay === null ? 1 : 0) - (b.replay === null ? 1 : 0) || (a.replay?.path ?? '').localeCompare(b.replay?.path ?? '') || (a.entry.view.second ?? 0) - (b.entry.view.second ?? 0));
    let loaded = null;
    for (const job of order) {
      const { entry } = job;
      const { name, kind, view } = entry;
      const file = `${out}/${viewFile(name, kind)}`;
      const base = { name, kind, window: window.name, shows: view.shows ?? null, file };
      const faultsBefore = opened.faults.length;
      try {
        if (job.replay === null) {
          await call(opened.page, 'openScreen', view.screen, ...(typeof view.moment === 'string' ? [view.moment] : []));
          loaded = null;
          const still = await keepStill(opened.page, file);
          const stands = await call(opened.page, 'screen');
          if (stands.id !== view.screen || (typeof view.moment === 'string' && stands.moment !== view.moment)) throw new Error(`"${stands.id}/${stands.moment}" stands, not the screen the view names`);
          done.push({ ...base, screen: stands, bytes: still.bytes, sha256: still.sha256, width: still.width, height: still.height });
          continue;
        }
        const { path, replay } = job.replay;
        if (replay.capRow !== layout.capRow) throw new Error(`${path} was recorded on the cap row ${replay.capRow}; the window ${window.name} plays on ${layout.capRow}`);
        if (loaded !== path) { await call(opened.page, 'loadReplay', replay); loaded = path; }
        const step = stepOfSecond(view.second, hz);
        if (step > replay.steps) throw new Error(`second ${view.second} is step ${step}; ${path} has ${replay.steps} steps (${secondOfStep(replay.steps, hz).toFixed(2)} s)`);
        const from = { replay: path, replaySha256: fileHash(path), seed: replay.seed, level: replay.start.level, second: view.second, step };
        if (kind === 'still') {
          const now = await call(opened.page, 'toTick', step);
          const still = await keepStill(opened.page, file);
          const check = await call(opened.page, 'checkReplay');
          if (!check.equal) throw new Error(`the page does not meet the replay's checkpoints on the way to step ${step}: ${check.matched} of ${check.made} equal`);
          done.push({ ...base, ...from, run: now, screen: await call(opened.page, 'screen'), checkpointsMet: check.matched, bytes: still.bytes, sha256: still.sha256, width: still.width, height: still.height });
          continue;
        }
        // The clip: its pictures one after another, then the encoder.
        const pictures = clipPictures(view.second, view.lengthSeconds, fps, hz);
        const last = pictures[pictures.length - 1];
        if (!last) throw new Error(`a clip of ${view.lengthSeconds} s at ${fps} pictures a second holds no picture`);
        if (last.step > replay.steps) throw new Error(`the clip ends at step ${last.step}; ${path} has ${replay.steps} steps (${secondOfStep(replay.steps, hz).toFixed(2)} s)`);
        const framesDir = `${out}/${FRAMES}`;
        rmSync(at(framesDir), { recursive: true, force: true });
        mkdirSync(at(framesDir), { recursive: true });
        let size = null;
        for (let k = 0; k < pictures.length; k++) {
          await call(opened.page, 'toTick', pictures[k].step);
          const still = await keepStill(opened.page, `${framesDir}/frame-${String(k).padStart(5, '0')}.png`, { alpha: pictures[k].alpha });
          size ??= { width: still.width, height: still.height };
        }
        const check = await call(opened.page, 'checkReplay');
        if (!check.equal) throw new Error(`the page does not meet the replay's checkpoints on the way to step ${last.step}: ${check.matched} of ${check.made} equal`);
        encode(framesDir, fps, file);
        if (!keepFrames) rmSync(at(framesDir), { recursive: true, force: true });
        done.push({ ...base, ...from, lengthSeconds: view.lengthSeconds, fps, pictures: pictures.length, lastStep: last.step, checkpointsMet: check.matched, ...size, bytes: statSync(at(file)).size, sha256: fileHash(file), frames: keepFrames ? framesDir : null });
      } catch (e) {
        const more = opened.faults.length > faultsBefore ? ` (the page faulted: ${opened.faults.slice(faultsBefore).join('; ')})` : '';
        done.push({ ...base, fault: `${String(e.message ?? e).split('\n')[0]}${more}` });
      }
    }
    if (opened.outside.length) for (const d of done) d.fault ??= `the page asked for ${opened.outside.length} addresses outside this machine`;
  } finally {
    await opened.close();
  }
  return done;
}

export async function main(a = args()) {
  if (a.moments !== undefined) {
    if (typeof a.moments !== 'string') throw new Error('--moments takes a replay file.');
    return moments(a.moments);
  }
  const unit = a._[0];
  if (!unit) throw new Error('Usage: node tools/views.mjs <unit> [--only still1,clip] [--views file.json] [--out dir] [--fps N] [--keep-frames] | --moments <replay>');
  const cfg = readJson(CONFIG);
  const trial = typeof a.views === 'string';
  if (trial && !Object.hasOwn(cfg.units ?? {}, unit)) throw new Error(`There is no unit "${unit}" in ${CONFIG}. The units are: ${Object.keys(cfg.units ?? {}).join(', ')}.`);
  const where = trial ? a.views : `units.${unit}.views of ${CONFIG}`;
  let entries = trial ? viewsOf(readJson(a.views), a.views) : unitViews(unit, cfg);
  const clip = entries.find((e) => e.name === CLIP) ?? null;
  const only = list(a.only);
  if (only !== null) {
    const unknown = only.filter((n) => !entries.some((e) => e.name === n));
    if (unknown.length) throw new Error(`${where} holds no view "${unknown.join('", "')}". Its views are: ${entries.map((e) => e.name).join(', ')}.`);
    entries = entries.filter((e) => only.includes(e.name));
  }
  const out = typeof a.out === 'string' ? a.out : `${OUT}/${unit}`;
  const windows = configWindows(cfg);
  const results = [];
  const jobs = [];

  // What is not set is said first, a view a line, before any browser.
  const rules = await openRules();
  let hz;
  try {
    hz = rules.data.stepHz;
    for (const entry of entries) {
      const lacks = viewLacks(entry, Object.keys(windows));
      if (lacks.length) { results.push({ name: entry.name, kind: entry.kind, window: entry.view?.window ?? null, shows: entry.view?.shows ?? null, notSet: lacks, fault: `not set: it lacks ${lacks.join(', ')}` }); continue; }
      const window = { ...windows[entry.view.window], name: entry.view.window };
      if (entry.kind === 'still' && typeof entry.view.screen === 'string') { jobs.push({ entry, window, replay: null }); continue; }
      try {
        const found = replayOfView(entry, clip, window);
        // Refused by name before a step: a replay of another data set or another file format is no view's.
        rules.sim.refuseReplay(found.replay, rules.data);
        const committed = isCommitted(found.path);
        // A view of the config comes from a committed replay (kit/07 l.97); a trial's may lie anywhere.
        if (!trial && committed !== true) throw new Error(`${found.path} is not committed${committed === null ? ' as far as git says' : ' (or is changed since)'}: a view comes from a committed replay`);
        jobs.push({ entry, window, replay: found, committed });
      } catch (e) {
        results.push({ name: entry.name, kind: entry.kind, window: window.name, shows: entry.view.shows ?? null, fault: isRefusal(e) ? `its replay is refused (${e.name}): ${e.message}` : String(e.message ?? e) });
      }
    }
  } finally {
    await rules.close();
  }
  const fps = a.fps === undefined ? hz : Number(a.fps);
  if (!(fps > 0)) throw new Error('--fps is a number above 0.');
  const needsClip = jobs.some((j) => j.entry.kind === 'clip');
  const encoder = needsClip ? encoderFound() : null;
  if (needsClip && encoder === null) {
    for (const j of jobs.filter((x) => x.entry.kind === 'clip')) results.push({ name: j.entry.name, kind: 'clip', window: j.window.name, shows: j.entry.view.shows ?? null, fault: `this machine has no ${ENCODER.program}: the clip is not made` });
  }
  const toWrite = jobs.filter((j) => j.entry.kind !== 'clip' || encoder !== null);

  let launched = null;
  if (toWrite.length) {
    ensureBuilt();
    const site = await serveDist();
    launched = await launch({ gpu: Boolean(a.gpu) });
    try {
      for (const window of windowsAsked([...new Set(toWrite.map((j) => j.window.name))], cfg)) {
        const written = await writeWindow(launched.browser, site.url, window, toWrite.filter((j) => j.window.name === window.name), hz, fps, out, Boolean(a['keep-frames']));
        for (const w of written) {
          const job = toWrite.find((j) => j.entry.name === w.name);
          results.push(job && job.replay ? { ...w, replayCommitted: job.committed } : w);
        }
      }
    } finally {
      await launched.browser.close();
      await site.close();
    }
  }

  results.sort((x, y) => entries.findIndex((e) => e.name === x.name) - entries.findIndex((e) => e.name === y.name));
  const written = results.filter((r) => !r.fault);
  const pass = results.length > 0 && written.length === results.length;
  for (const r of results) {
    if (r.fault) console.log(`views:   FAIL  ${r.name}${r.window ? ` (${r.window})` : ''}: ${r.fault}`);
    else if (r.replay) console.log(`views:   pass  ${r.name} (${r.window}): ${r.file}, ${r.width} x ${r.height}, ${r.bytes} bytes, sha256 ${r.sha256.slice(0, 12)}; seed ${r.seed} of ${r.level} at second ${r.second} (step ${r.step})${r.kind === 'clip' ? `, ${r.lengthSeconds} s as ${r.pictures} pictures at ${r.fps} a second` : `, the screen ${r.screen.id}/${r.screen.moment}`}; ${r.checkpointsMet} checkpoints met; from ${r.replay}${r.replayCommitted === true ? '' : ' (NOT committed)'}`);
    else console.log(`views:   pass  ${r.name} (${r.window}): ${r.file}, ${r.width} x ${r.height}, ${r.bytes} bytes, sha256 ${r.sha256.slice(0, 12)}; the screen ${r.screen.id}/${r.screen.moment}`);
  }
  writeJson(`${out}/views.json`, record({ made: mt(), unit, from: where, trial, stepHz: hz, clipFps: fps, encoder, browser: launched?.version ?? null, drawing: launched?.drawing ?? null, pass, views: results }));
  const notSet = results.filter((r) => r.notSet).length;
  console.log(`views: ${pass ? 'PASS' : 'FAIL'}  ${unit}: ${written.length} of ${results.length} views written${trial ? ` (a trial: the views are ${where}'s, not the config's)` : ''}${notSet ? `; ${notSet} not set in ${where} (the Builder sets them in the phase that first builds the unit: kit/07-QUALITY-BAR.md, Judged stills and frames)` : ''}; record: ${out}/views.json`);
  return pass ? 0 : 1;
}

if (process.argv[1] && at(process.argv[1]) === at('tools/views.mjs')) {
  main().then((code) => process.exit(code), (e) => {
    console.error(`views: ${e.message ?? e}`);
    process.exit(1);
  });
}
