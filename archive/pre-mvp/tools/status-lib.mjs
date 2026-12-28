// The pure parts of npm run status (tests/tools/status.test.ts): the house rule of a file's name, the
// numbers that go on, the phases table, the hours of the clock, and the draft of the status text.
import { findAddresses } from './hostcheck.mjs';

/** The text of a section of kit/PROGRESS.md, from its heading to the next of the same depth. */
export function section(text, heading) {
  const lines = text.split('\n');
  const start = lines.findIndex((l) => l.trim() === `## ${heading}`);
  if (start === -1) return '';
  let end = lines.findIndex((l, i) => i > start && /^## /.test(l));
  if (end === -1) end = lines.length;
  return lines.slice(start + 1, end).join('\n');
}

/** The number the next screenshot takes: one more than the highest in Latest pictures (1 when there is none). */
export function nextScreenshotNumber(progressText) {
  let highest = 0;
  for (const m of section(progressText, 'Latest pictures').matchAll(/\bScreenshot (\d+)\b/g)) highest = Math.max(highest, Number(m[1]));
  return highest + 1;
}

/** A few plain words for a file name: letters, digits and spaces, each word with a capital. */
export function plainWords(s) {
  return String(s)
    .replace(/[^A-Za-z0-9]+/g, ' ')
    .trim()
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0].toUpperCase() + w.slice(1))
    .join(' ');
}

/**
 * The house rule of a screenshot's name, from export.files.screenshot of the config:
 * "Dusk Knight - Screenshot <NN> - <Description> - <Resolution>" and the extension.
 * @param {string} pattern @param {number} n @param {string} what @param {number} width @param {number} height
 */
export function screenshotName(pattern, n, what, width, height, ext = 'png') {
  if (!Number.isInteger(n) || n < 1) throw new Error('a screenshot number is a whole number from 1 up');
  const words = plainWords(what);
  if (!words) throw new Error('a screenshot needs a few plain words that say what it shows');
  for (const token of ['<NN>', '<Description>', '<Resolution>']) if (!pattern.includes(token)) throw new Error(`the pattern of the config has no ${token}`);
  return `${pattern.replace('<NN>', String(n).padStart(2, '0')).replace('<Description>', words).replace('<Resolution>', `${width}x${height}`)}.${ext}`;
}

/** What a still shows, from its record (tools/still.mjs) or, with none, from its file name. */
export function whatOf(fileName, record, windows) {
  if (record && record.scene) {
    const win = windows?.[record.window]?.name ?? record.window ?? '';
    return plainWords(`${record.scene} scene ${win} frame ${record.frame}${record.diagnostic ? ` ${record.diagnostic} view` : ''}`);
  }
  return plainWords(fileName.replace(/\.[a-z0-9]+$/i, ''));
}

/**
 * The size of a copy whose longest edge is at most `edge`. Never larger than the still itself.
 * @param {number} width @param {number} height @param {number} edge
 */
export function fitEdge(width, height, edge) {
  const longest = Math.max(width, height);
  if (!(edge > 0) || longest <= edge) return { width, height, scaled: false };
  const k = edge / longest;
  return { width: Math.max(1, Math.round(width * k)), height: Math.max(1, Math.round(height * k)), scaled: true };
}

/** The longest edge of the largest window of the config: the default of --edge (a tool's number). */
export function longestWindowEdge(cfg) {
  let edge = 0;
  for (const w of Object.values(cfg.windows)) if (w && typeof w === 'object' && Number.isFinite(w.width)) edge = Math.max(edge, w.width, w.height);
  return edge;
}

/** How many small pictures kit/shared/status.md asks for: { min, max }. */
export function picturesAsked(statusMd) {
  const m = statusMd.match(/\((\d+) to (\d+) small images\)/);
  if (!m) throw new Error('kit/shared/status.md no longer says how many small images a status carries');
  return { min: Number(m[1]), max: Number(m[2]) };
}

/** The Phases table of kit/PROGRESS.md: phase, name, summary, receives, status. */
export function phasesTable(progressText) {
  const rows = [];
  for (const line of section(progressText, 'Phases').split('\n')) {
    const cells = line.split('|').map((c) => c.trim());
    if (cells.length < 6 || !/^\d+$/.test(cells[1])) continue;
    const colon = cells[2].indexOf(':');
    // The status cell is `done`, `in progress` or `pending`, and may go on with a date in brackets.
    const state = cells[4].match(/^(done|in progress|pending)\b/i);
    rows.push({ phase: Number(cells[1]), name: colon === -1 ? cells[2] : cells[2].slice(0, colon), summary: colon === -1 ? cells[2] : cells[2].slice(colon + 1).trim(), receives: cells[3], status: state ? state[1].toLowerCase() : cells[4], statusCell: cells[4] });
  }
  return rows;
}

const two = (n) => (Math.round(n * 100) / 100).toFixed(2);

/** The hours of the quality clock, the game's and the film's apart (AGENTS.md, Showing the work). */
export function clockLines(clock) {
  const q = clock.quality;
  return [
    `Quality hours, game: ${two(q.usedGameHours)} used, ${two(Math.max(0, q.gameHours - q.usedGameHours))} left of ${q.gameHours}`,
    `Quality hours, film: ${two(q.usedFilmHours)} used, ${two(Math.max(0, q.filmHours - q.usedFilmHours))} left of ${q.filmHours}`,
  ];
}

/** The score line and the lowest unit, by the rule of tools/clock.mjs, from the Units table. */
export function scoreLines(units, cfg) {
  const isScore = (u) => /^\d+(\.\d+)?$/.test(u.score);
  const scored = units.filter(isScore);
  if (units.length && scored.length === units.length) {
    const low = scored.reduce((m, u) => (Number(u.score) < Number(m.score) ? u : m));
    return [`Project score: ${low.score} of 10`, `Lowest unit: ${low.unit} (${cfg.units[low.unit]?.name ?? low.unit}) at ${low.score}`];
  }
  const firstOpen = units.find((u) => !isScore(u));
  return [
    'Project score: not scored: no comparison sets',
    `Lowest unit: ${scored.length ? `${scored.length} of ${units.length} units have a score; ${firstOpen.unit} has none` : 'none named: no unit has a score'}`,
  ];
}

/** Every address in a text that is not one of the allowed ones. The draft is written only when this is empty. */
export function addressesNotAllowed(text, allowed = []) {
  const ok = new Set(allowed.filter(Boolean));
  return findAddresses(text).filter((f) => !ok.has(f.address));
}

/**
 * The draft of the status text, in the format of kit/shared/status.md. What only the lead can say
 * stands in angle brackets. The address of a working copy is never written: its line asks for the
 * lead's hand.
 */
export function draftStatus({ time, phases, currentPhase, files, clock, units, cfg, commit, branch, workingCopyUp, landed = [] }) {
  const now = phases.find((p) => p.phase === currentPhase) ?? phases[0];
  const later = phases.filter((p) => p.phase > (now?.phase ?? -1) && p.status !== 'done');
  const live = cfg.hosting?.liveAddress ?? null;
  const play = live
    ? `${cfg.export.liveButtonText}: ${live}`
    : workingCopyUp
      ? `${cfg.export.liveButtonText}: <the address of the working copy, put in by the lead's hand; it is written in no file>`
      : 'No live address exists yet and no working copy is up: this status carries screenshots and a short clip. <the lead says why in one line>';
  const lines = [
    'Decision needed: <a plain question or choice for Brandon, or "None">',
    '',
    `Status (${time}): Phase ${now.phase} ${now.status === 'done' ? 'complete' : now.status} (${now.name})`,
    `What landed: ${landed.length ? `<the lead rewrites as 1 to 2 lines of MEASURED work; the ${landed.length} commit${landed.length === 1 ? '' : 's'} since the last status, newest first: ${landed.slice(0, 6).join('; ')}${landed.length > 6 ? `; and ${landed.length - 6} more` : ''}>` : '<1 to 2 lines of MEASURED work since the last status>'}`,
    `Attached: ${files.length ? files.join(', ') : 'no still exists yet'}`,
    play,
    '',
    'Phases remaining:',
    ...(later.length ? later.map((p) => `- Phase ${p.phase} (${p.name}): ${p.summary} | You receive: ${p.receives}`) : ['- none']),
    '',
    `Open items: <a short list with scores or blockers, or "None">`,
    ...scoreLines(units, cfg),
    ...clockLines(clock),
    `Quality check: ${clock.quality.check}`,
    'Renders / ElevenLabs credits used: <MEASURED counts, or "0 credits (no budget set)">',
    `Links (optional): branch ${branch}${commit ? ` at commit ${commit}` : ''}${cfg.hosting?.workingReviewPage ? `; review page ${cfg.hosting.workingReviewPage}` : ''}`,
  ];
  return lines.join('\n') + '\n';
}
