// node tools/page-opens.mjs <main> [--always] (npm run page-opens -- <main> [--always]):
// for a head that moves a read of the page, the site is built
// and the built page is opened three ways; a head that moves none is said so and nothing is built.
//
// The case (Dec 10, 2026, the giants' painter's report, work/reports/giants_painter.md): a hand-in whose
// tests and dev pages were green did not open as a built game, by a ring of imports that only the built
// page's order of reading met; "my measured run ... built no page". The lead's row (mail tb174, Dec 10,
// 2026, 9:50 AM MT): "a build with the built page opened for every head that changes an import".
//
// The three ways are the giants' painter's own measure: "the built page opened three ways: a player's
// page, the capture page of the game, the capture page alone: all \"ready\"".
//
// It writes dist/ (the build's own folder, in no commit) and nothing else; it pushes nothing.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { pathToFileURL } from 'node:url';
import { diskTree, entriesOf, faultWords, isCode, pageWalk, readLinesOf } from './lib/import-rings.mjs';
import { freeMbOf, hostOf } from './lib/gate-host.mjs';

const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;

export const PAGE_OPENS = {
  /**
   * The step's name among the scripts of package.json: `npm run page-opens -- <main>`.
   * PICK (the lead's tb194, Dec 10, 2026, 9:58 PM MT, row O2895: "the scripts name is your pick"): the tool's
   * own name, as mark-floor and check-config are named. Easy to undo: one word here and one in package.json.
   */
  script: 'page-opens',
  /** What the script runs, word for word. */
  command: 'node tools/page-opens.mjs',
  /** The word that builds and opens whatever the head moved. */
  always: '--always',
  /** The folder whose files of code are the page's. */
  code: 'src/',
  /**
   * Files that are no code of src/ and set what the page reads first and how it is packed.
   * PICK (the row says "changes an import" and names no file): a head that changes one of these two is
   * counted as one that moves a read, without reading what changed in it. Easy to undo: empty this list.
   */
  whole: ['index.html', 'vite.config.ts'],
  /**
   * The free megabytes under which no build is started (the lead's disk line by mail: "no whole build and
   * no whole test list under 1,600 megabytes free"). A working value of this tool, no number of the game.
   */
  freeFloorMb: 1600,
  /**
   * The most a page is waited for, in milliseconds: the same 60 seconds tests/app/hidden-page-check.mjs
   * waits for the game's page (its LOAD_MS). A working value of this tool, no number of the game.
   */
  pageMs: 60 * 1000,
};

/**
 * The words after the script's name. @param {string[]} argv
 * @returns {{ main: string | null, always: boolean, fault: string | null }}
 */
export function wordsOf(argv) {
  const usage = `node tools/page-opens.mjs <main> [${PAGE_OPENS.always}]`;
  const dashed = argv.filter((w) => w.startsWith('-') && w !== PAGE_OPENS.always);
  const named = argv.filter((w) => !w.startsWith('-'));
  const fault = dashed.length > 0 ? `the step takes the landed main and the one word ${PAGE_OPENS.always} (${usage}), not ${dashed.join(' ')}`
    : named.length !== 1 ? `name the landed main, by its sha or its name, once (${usage})`
      : null;
  return { main: fault === null ? named[0] : null, always: argv.includes(PAGE_OPENS.always), fault };
}

/** Whether a path of a diff is the page's to read: a file of code under src/, or one of the files counted whole. @param {string} path */
export const isOfThePage = (path) => PAGE_OPENS.whole.includes(path) || (path.startsWith(PAGE_OPENS.code) && isCode(path));

/**
 * The changed files that are read for a moved read: the files counted whole, and the code under src/ that
 * the head's page reads (tools/lib/import-rings.mjs, pageWalk's `order`). A script of a builder's own under
 * src/ that the page never reads moves nothing of the page and is left out, counted.
 * PICK (the row says "every head that changes an import" and names no file): an import of a file the page
 * does not read is not counted. Easy to undo: give `walked` as null, and every file of code under src/ is read.
 * @param {string[]} paths the changed paths, from the root @param {string[] | null} walked the files the
 *   head's page reads, null where the walk was not made @returns {{ read: string[], left: string[] }}
 */
export function readOf(paths, walked) {
  const ofPage = paths.filter(isOfThePage);
  const held = walked === null ? null : new Set(walked);
  const read = ofPage.filter((path) => PAGE_OPENS.whole.includes(path) || held === null || held.has(path));
  return { read, left: ofPage.filter((path) => !read.includes(path)) };
}

/**
 * Which files of a head move a read of the page. Nothing is run or read from a disk here.
 * @param {{ path: string, before: string | null | undefined, after: string | null | undefined }[]} rows a
 *   changed file with its text at main and in the head: null where the file does not stand there, undefined
 *   where its text was NOT READ (a blob this clone does not hold)
 * @returns {{ path: string, why: string }[]} the files that move a read, each with why, in the rows' order
 */
export function movedOf(rows) {
  const out = [];
  for (const row of rows) {
    if (!isOfThePage(row.path)) continue;
    if (PAGE_OPENS.whole.includes(row.path)) { out.push({ path: row.path, why: 'it sets what the page reads first or how it is packed: counted whole' }); continue; }
    if (row.before === undefined || row.after === undefined) { out.push({ path: row.path, why: `its text ${row.before === undefined ? 'at main' : 'in the head'} was NOT READ: counted as moved` }); continue; }
    let before;
    let after;
    try {
      before = row.before === null ? [] : readLinesOf(row.path, row.before);
      after = row.after === null ? [] : readLinesOf(row.path, row.after);
    } catch (e) {
      out.push({ path: row.path, why: `not read as code (${e instanceof Error ? e.message.split('\n')[0] : String(e)}): counted as moved` });
      continue;
    }
    if (before.length === after.length && before.every((line, i) => line === after[i])) continue;
    const gone = before.filter((line) => !after.includes(line));
    const come = after.filter((line) => !before.includes(line));
    const why = gone.length === 0 && come.length === 0
      ? 'the same reads in another order'
      : [come.length > 0 ? `${plural(come.length, 'read')} new (${come.join('; ')})` : '', gone.length > 0 ? `${plural(gone.length, 'read')} gone (${gone.join('; ')})` : ''].filter((w) => w !== '').join(', ');
    out.push({ path: row.path, why });
  }
  return out;
}

/**
 * The three ways the built page is opened, at a window of the config: the address of each after the site's own.
 * The game's capture page is the play proof's seam (tools/playproof.mjs, SEAM.url); the capture page alone is
 * the address tools/browser.mjs's openPage makes; a player's page names no word.
 * @param {string} window a name of `windows` in config/showcase.json @param {(window: string) => string} gameUrl
 * @returns {{ name: string, address: string }[]}
 */
export function waysOf(window, gameUrl) {
  return [
    { name: 'a player\'s page', address: '' },
    { name: 'the capture page of the game', address: gameUrl(window) },
    { name: 'the capture page alone', address: `?${new URLSearchParams({ mode: 'capture', window })}` },
  ];
}

/**
 * What the opened pages say, a line a page, and the last line. Nothing is run here.
 * @param {{ name: string, address: string, ms: number, notReady: string | null, faults: string[], outside: string[] }[]} opened
 * @returns {{ ok: boolean, lines: string[], last: string }}
 */
export function verdictOf(opened) {
  const lines = [];
  const bad = [];
  for (const o of opened) {
    const where = o.address === '' ? 'no word in its address' : o.address;
    const wrong = [
      ...(o.notReady !== null ? [`NOT READY (${o.notReady})`] : []),
      ...(o.faults.length > 0 ? [`${plural(o.faults.length, 'fault')} of the page (${o.faults.join(' | ')})`] : []),
      ...(o.outside.length > 0 ? [`${plural(o.outside.length, 'request')} that left this machine, refused (${o.outside.join(', ')})`] : []),
    ];
    if (wrong.length > 0) bad.push(o.name);
    lines.push(wrong.length === 0 ? `PASS  ${o.name} (${where}): ready in ${o.ms} ms, no fault of the page, no request that left this machine` : `FAIL  ${o.name} (${where}): ${wrong.join('; ')}`);
  }
  const last = opened.length === 0 ? 'FAIL: no page was opened'
    : bad.length === 0 ? `PASS: the built page opens ${plural(opened.length, 'way')}`
      : `FAIL: the built page does not open as ${bad.join(', ')}`;
  return { ok: opened.length > 0 && bad.length === 0, lines, last };
}

/** One way opened, measured. */
async function openOne(browser, baseUrl, way, window) {
  const context = await browser.newContext({ viewport: { width: window.width, height: window.height }, deviceScaleFactor: 1, hasTouch: window.touch === true, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const outside = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e).split('\n')[0]));
  page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text().split('\n')[0]); });
  const from = Date.now();
  let notReady = null;
  let timer;
  try {
    await page.goto(`${baseUrl}${way.address}`, { waitUntil: 'load', timeout: PAGE_OPENS.pageMs });
    await Promise.race([
      page.evaluate(() => window.showcase.ready),
      new Promise((_, no) => { timer = setTimeout(() => no(new Error(`not ready in ${PAGE_OPENS.pageMs} ms`)), PAGE_OPENS.pageMs); }),
    ]);
  } catch (e) {
    notReady = String(e instanceof Error ? e.message : e).split('\n')[0];
  } finally {
    clearTimeout(timer);
  }
  const ms = Date.now() - from;
  await context.close().catch(() => undefined);
  return { ...way, ms, notReady, faults, outside };
}

/** The hour in Mountain Time, as the lead's mails say it. */
const hourOf = (date) => date.toLocaleTimeString('en-US', { timeZone: 'America/Boise', hour: 'numeric', minute: '2-digit', second: '2-digit', timeZoneName: 'short' });

/** The step. @param {string[]} argv the words after the script's name @returns {Promise<number>} the exit code */
export async function main(argv) {
  const say = (words) => process.stdout.write(`page-opens: ${words}\n`);
  const root = resolve(import.meta.dirname, '..');
  const asked = wordsOf(argv);
  if (asked.fault) { say(`REFUSED: ${asked.fault}: nothing built`); return 1; }
  // A call that reads the trees of two commits asks the remote for nothing: a blob this clone lacks is said.
  const git = (args) => spawnSync('git', args, { cwd: root, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024, env: { ...process.env, GIT_NO_LAZY_FETCH: '1' } });
  const one = (args) => { const r = git(args); return r.status === 0 ? r.stdout.trim() : null; };
  const head = one(['rev-parse', '--verify', '--quiet', 'HEAD^{commit}']);
  const mainSha = one(['rev-parse', '--verify', '--quiet', `${asked.main}^{commit}`]);
  if (head === null || mainSha === null) { say(`REFUSED: ${head === null ? 'HEAD' : asked.main} is no commit of this clone (fetch it by its full sha first): nothing built`); return 1; }
  // The diff is from where the head and main part, as tools/after-push.mjs reads it (its PICK): what main
  // gained since is not the head's.
  const base = one(['merge-base', mainSha, head]);
  if (base === null) { say(`REFUSED: the head ${head} and ${asked.main} (${mainSha}) share no commit: nothing built`); return 1; }
  const diff = git(['diff', '--name-only', '--no-renames', base, head]);
  const status = git(['status', '--porcelain', '--no-renames', '--untracked-files=all']);
  if (diff.status !== 0 || status.status !== 0) { say(`REFUSED: the diff of ${base} against ${head} or the working tree was not read (${String((diff.status !== 0 ? diff : status).stderr).trim().split('\n')[0]}): nothing built`); return 1; }
  // The build is of the working tree: a path of it that is changed or new is read as the head's are.
  const ofTree = status.stdout.split('\n').filter((l) => l.trim() !== '').map((l) => l.slice(3).replace(/^"|"$/g, ''));
  // The head's page is walked first: which files it reads, and whether the walk itself finds a ring.
  let walk = null;
  let walkFault = null;
  try {
    walk = pageWalk(diskTree(root), entriesOf(readFileSync(join(root, 'index.html'), 'utf8')));
  } catch (e) {
    walkFault = String(e instanceof Error ? e.message : e).split('\n')[0];
  }
  const changed = [...new Set([...diff.stdout.split('\n').filter((l) => l !== ''), ...ofTree])].sort();
  const { read: paths, left } = readOf(changed, walk === null ? null : walk.order);
  const rows = paths.map((path) => {
    const tree = one(['ls-tree', base, '--', path]);
    const sha = tree === null ? undefined : tree === '' ? null : tree.split(/\s+/)[2];
    let before = sha;
    if (typeof sha === 'string') { const blob = git(['cat-file', 'blob', sha]); before = blob.status === 0 ? blob.stdout : undefined; }
    let after = null;
    try { after = readFileSync(join(root, path), 'utf8'); } catch (e) { after = e && e.code === 'ENOENT' ? null : undefined; }
    return { path, before, after };
  });
  const moved = movedOf(rows);
  say(`the head ${head} against ${asked.main} (${mainSha})${base === mainSha ? '' : `; the head does not hold it: the diff is from where they part, ${base}`}` +
    `${ofTree.length === 0 ? '' : `; ${plural(ofTree.length, 'path')} of the working tree changed or new, read with the head's`}`);
  say(walk === null
    ? `THE PAGE WAS NOT WALKED (${walkFault}): every changed file of code under ${PAGE_OPENS.code} is read`
    : `the head's page reads ${plural(walk.order.length, 'file')} of code, walked from ${walk.order.length === 0 ? 'no file' : 'index.html\'s first file'}; ${plural(walk.lists.length, 'eager list')} of code, ${plural(walk.faults.length, 'ring')} through one`);
  const rings = walk === null ? [] : walk.faults;
  for (const f of rings) say(`RING  ${faultWords(f)}`);
  say(`${plural(paths.length, 'changed file')} of the page read (code under ${PAGE_OPENS.code} that the page reads, ${PAGE_OPENS.whole.join(', ')}); ` +
    `${plural(left.length, 'changed file')} of code under ${PAGE_OPENS.code} left out, which the page does not read; ${moved.length} of those read ${moved.length === 1 ? 'moves' : 'move'} a read of the page`);
  for (const m of moved) say(`MOVED  ${m.path}: ${m.why}`);
  if (moved.length === 0 && rings.length === 0 && !asked.always) {
    say(`PASS: this head moves no read of the page: nothing built, no page opened (${PAGE_OPENS.always} builds and opens it all the same)`);
    return 0;
  }
  const host = hostOf(root);
  const free = freeMbOf(root);
  const beside = !host.beside ? 'what rode beside was NOT READ' : host.beside.length === 0 ? 'nothing of the build\'s tools rode beside at the start'
    : `NOT ALONE at the start: ${plural(host.beside.length, 'process', 'processes')} of work beside (${host.beside.slice(0, 3).map((p) => `pid ${p.pid}: ${p.args}`).join('; ')})`;
  say(`the host: free disk ${free === null ? 'NOT READ' : `${free} MB`} at the start; ${beside}`);
  if (free !== null && free < PAGE_OPENS.freeFloorMb) {
    say(`REFUSED: ${free} MB free, under the ${PAGE_OPENS.freeFloorMb} MB a build is started with: nothing built, NOT MEASURED`);
    return 1;
  }
  const began = new Date();
  const env = Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('VITEST')));
  const built = spawnSync(process.execPath, [join(root, 'tools', 'build.mjs')], { cwd: root, env, stdio: ['ignore', 'inherit', 'inherit'] });
  const buildS = Math.round((Date.now() - began.getTime()) / 1000);
  if (built.status !== 0) {
    say(`began ${hourOf(began)}; node tools/build.mjs: exit code ${built.status ?? 'none'} after ${buildS} s`);
    say('FAIL: the site was not built: no page opened');
    return 1;
  }
  // The browser and the windows are read after the build, so a refusal above starts neither.
  const { launch, serveDist } = await import('./browser.mjs');
  const { windowsAsked } = await import('./lib/game-page.mjs');
  const { SEAM } = await import('./playproof.mjs');
  const window = windowsAsked()[0];
  const opened = [];
  let fault = null;
  let drive = null;
  let site = null;
  try {
    drive = await launch();
    site = await serveDist(join(root, 'dist'));
    for (const way of waysOf(window.name, SEAM.url)) opened.push(await openOne(drive.browser, site.url, way, window));
  } catch (e) {
    fault = String(e instanceof Error ? e.message : e).split('\n')[0];
  } finally {
    await drive?.browser.close().catch(() => undefined);
    await site?.close().catch(() => undefined);
  }
  const ended = new Date();
  const verdict = verdictOf(opened);
  say(`began ${hourOf(began)}, ended ${hourOf(ended)} (${Math.round((ended.getTime() - began.getTime()) / 1000)} s); node tools/build.mjs: exit code 0 after ${buildS} s; ` +
    `the window ${window.name}, ${window.width} by ${window.height}${drive ? `; ${drive.version}, ${drive.drawing}` : ''}`);
  for (const l of verdict.lines) say(l);
  if (fault !== null) { say(`FAIL: the pages were not all opened (${fault})`); return 1; }
  say(verdict.last);
  return verdict.ok ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) process.exitCode = await main(process.argv.slice(2));
