// npm run clock: keeps kit/CLOCK.json (kit/shared/quality-bar.md, rules 6 to 10 and 24 to 25;
// kit/05-ARCHITECTURE.md, The quality clock). The script decides nothing. Only the lead runs it.
//
//   npm run clock                        tick: add the time since the last tick, print the state
//   npm run clock -- --start             a new task starts: adds no time, sets the last tick to now
//   npm run clock -- --phase 1           the build is now in this phase (build time is a measurement only)
//   npm run clock -- --quality on --for game|film    the quality team starts working (rule 7)
//   npm run clock -- --quality off       the quality team stops working (waits for Brandon, no task)
//   npm run clock -- --add 12 --for game|film --words "<his words>"   hours he adds (rules 24, 25)
//   npm run clock -- --status            a status was delivered now
//   npm run clock -- --build-team-done   the freeze of Phase 5 is logged
//   npm run clock -- --check waiting|answered|"not reached"
import { readJson, writeJson, config, mt, hours, args, bootMs, unitsTable } from './lib.mjs';

const FILE = 'kit/CLOCK.json';
const a = args();
const now = Date.now();
const cfg = config();
const clock = readJson(FILE);
const q = clock.quality;

function log(what) {
  clock.log.push({ at: new Date(now).toISOString(), atMT: mt(now), what });
  if (clock.log.length > 400) clock.log.splice(0, clock.log.length - 400);
}

clock.build ??= { phase: null, phaseHours: {}, note: 'Build time per phase, a measurement only: build work has no hour cap (HOUSE-RULES 3).' };
q.runningFor ??= null;

// 1. The time since the last tick. A tick after a restart, or the first tick of a task, adds none.
const last = clock.lastTickAt ? Date.parse(clock.lastTickAt) : null;
const restarted = last !== null && bootMs() > last;
let addedHours = 0;
if (last !== null && !a.start && !restarted && now > last) {
  addedHours = (now - last) / 3600000;
  if (clock.build.phase !== null) {
    const k = String(clock.build.phase);
    clock.build.phaseHours[k] = (clock.build.phaseHours[k] ?? 0) + addedHours;
  }
  if (q.running && (q.runningFor === 'game' || q.runningFor === 'film')) {
    if (q.runningFor === 'game') q.usedGameHours += addedHours;
    else q.usedFilmHours += addedHours;
    q.usedHours = q.usedGameHours + q.usedFilmHours;
  }
} else if (restarted && !a.start) {
  log('tick after a restart of the machine: no time added');
}
clock.lastTickAt = new Date(now).toISOString();

// 2. What this call changes.
if (a.start) log('task start: no time added');
if (a.phase !== undefined) {
  const p = Number(a.phase);
  if (!cfg.phases.some((x) => x.id === p)) throw new Error(`no phase ${a.phase} in config/showcase.json`);
  clock.build.phase = p;
  log(`build phase is ${p}`);
}
if (a.quality !== undefined) {
  if (a.quality === 'on') {
    const f = a.for;
    if (f !== 'game' && f !== 'film') throw new Error('--quality on needs --for game or --for film');
    q.running = true;
    q.runningFor = f;
    q.startedAt ??= new Date(now).toISOString();
    log(`quality clock runs, for the ${f}`);
  } else if (a.quality === 'off') {
    q.running = false;
    q.runningFor = null;
    log('quality clock does not run');
  } else throw new Error('--quality takes on or off');
}
if (a.add !== undefined) {
  const n = Number(a.add);
  const f = a.for;
  if (!(n > 0)) throw new Error('--add needs a number of hours');
  if (f !== 'game' && f !== 'film') throw new Error('--add needs --for game or --for film');
  if (typeof a.words !== 'string') throw new Error('--add needs --words "<his words>"');
  if (f === 'game') q.gameHours += n; else q.filmHours += n;
  q.hours = q.gameHours + q.filmHours;
  q.added.push({ at: new Date(now).toISOString(), atMT: mt(now), hours: n, for: f, hisWords: a.words });
  log(`${n} hours added for the ${f}`);
}
if (a.status) { clock.lastStatusAt = new Date(now).toISOString(); log('status delivered'); }
if (a['build-team-done']) { q.buildTeamDone = true; log('build team done: the freeze of Phase 5 is logged'); }
if (a.check !== undefined) {
  if (!['not reached', 'waiting', 'answered'].includes(a.check)) throw new Error('--check takes: not reached, waiting, answered');
  q.check = a.check;
  log(`quality check: ${a.check}`);
}

writeJson(FILE, clock);

// 3. The state in plain words.
const units = unitsTable();
const scored = units.filter((u) => /^\d+(\.\d+)?$/.test(u.score));
let scoreLine;
let lowestLine;
if (units.length && scored.length === units.length) {
  const low = scored.reduce((m, u) => (Number(u.score) < Number(m.score) ? u : m));
  scoreLine = `${low.score} of 10`;
  lowestLine = `${low.unit} (${cfg.units[low.unit]?.name ?? low.unit}) at ${low.score}`;
} else {
  scoreLine = 'not scored: no comparison sets';
  const firstOpen = units.find((u) => !/^\d+(\.\d+)?$/.test(u.score));
  lowestLine = scored.length
    ? `${scored.length} of ${units.length} units have a score; ${firstOpen.unit} has none`
    : 'none named: no unit has a score';
}
const leftGame = Math.max(0, q.gameHours - q.usedGameHours);
const leftFilm = Math.max(0, q.filmHours - q.usedFilmHours);
const lines = [
  `Clock tick, ${mt(now)}`,
  `Quality hours, game: ${hours(q.usedGameHours)} used, ${hours(leftGame)} left of ${q.gameHours}`,
  `Quality hours, film: ${hours(q.usedFilmHours)} used, ${hours(leftFilm)} left of ${q.filmHours}`,
  `Quality hours, both: ${hours(q.usedHours)} used of ${q.hours}`,
  `Quality clock: ${q.running ? `running, for the ${q.runningFor}` : 'not running'}${q.startedAt ? '' : ' (not started: no unit is free of stand-ins yet)'}`,
  `Project score: ${scoreLine}`,
  `Lowest unit: ${lowestLine}`,
  `Quality check: ${q.check}`,
  `Build team done: ${q.buildTeamDone ? 'yes' : 'no'}`,
  `Build phase: ${clock.build.phase ?? 'none'}; build time by phase (measurement only): ${Object.entries(clock.build.phaseHours).map(([k, v]) => `phase ${k} ${hours(v)} h`).join(', ') || 'none'}`,
  `This tick added: ${hours(addedHours)} h of build time${q.running ? ' and of quality time' : ''}`,
  `Last status: ${clock.lastStatusAt ? mt(clock.lastStatusAt) : 'none'}${clock.lastStatusAt ? ` (${Math.round((now - Date.parse(clock.lastStatusAt)) / 60000)} min ago; due between ${cfg.working.statusMinGapMinutes} and ${cfg.working.statusMaxGapMinutes} min)` : ''}`,
];
if (q.usedGameHours >= q.gameHours && q.check === 'not reached') {
  lines.push('NOTE: the game\'s quality hours are used. The quality check of kit/shared/quality-bar.md, rules 18 to 27, is due for the game.');
}
if (!q.buildTeamDone && q.usedHours > q.hours / 2) {
  lines.push('NOTE: more than half of the quality hours are used before the build team has finished (rule 9).');
}
console.log(lines.join('\n'));
