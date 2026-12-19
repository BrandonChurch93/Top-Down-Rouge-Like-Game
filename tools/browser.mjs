// The headless browser of the helper commands: the machine's own Chromium, driven by playwright-core.
// Installing never downloads a browser. The browser is found at run time: an environment variable
// first, then the Playwright cache, then the usual places of a system browser.
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { createServer } from 'node:http';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { cpus, homedir, totalmem, platform, arch, release } from 'node:os';
import { extname, join, normalize, relative, sep } from 'node:path';
import { chromium } from 'playwright-core';
import { at } from './lib.mjs';
import { DEFAULT_SAYS, HEADER, sendsFromEnv, sendsOf, sendsRecord } from './lib/host-sends.mjs';

export const BROWSER_ENV = ['SHOWCASE_BROWSER', 'PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH', 'CHROME_PATH'];

// Stills repeat only when the device scale factor and the colour profile are fixed.
const FIXED_ARGS = [
  '--force-device-scale-factor=1',
  '--force-color-profile=srgb',
  '--hide-scrollbars',
  '--disable-lcd-text',
  '--font-render-hinting=none',
  '--disable-background-timer-throttling',
  '--disable-renderer-backgrounding',
];
// Cloud machines draw in software (kit/shared/PERPLEXITY-FACTS.md). `--gpu` leaves these out, for a
// machine with a graphics card (render:local on the MacBook Pro).
const SOFTWARE_ARGS = ['--use-gl=angle', '--use-angle=swiftshader'];

// Playwright adds its own switches even with an explicit executable. Keep Chromium's protections
// on both drawing paths; a host that cannot run this way must fail the check, not retry unguarded.
function launchOptions(executablePath, gpu = false) {
  return {
    executablePath,
    headless: true,
    chromiumSandbox: true,
    ignoreDefaultArgs: [
      '--enable-unsafe-swiftshader',
      '--unsafely-disable-devtools-self-xss-warnings',
      '--disable-ipc-flooding-protection',
    ],
    args: [...FIXED_ARGS, ...(gpu ? [] : SOFTWARE_ARGS)],
  };
}

function cacheCandidates() {
  const roots = [process.env.PLAYWRIGHT_BROWSERS_PATH, join(homedir(), '.cache', 'ms-playwright'), join(homedir(), 'Library', 'Caches', 'ms-playwright'), join(homedir(), 'AppData', 'Local', 'ms-playwright')].filter(Boolean);
  const inside = [
    ['chrome-linux64', 'chrome'], ['chrome-linux', 'chrome'],
    ['chrome-mac', 'Chromium.app', 'Contents', 'MacOS', 'Chromium'],
    ['chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'],
    ['chrome-mac-x64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'],
    ['chrome-win', 'chrome.exe'], ['chrome-win64', 'chrome.exe'],
  ];
  const out = [];
  for (const root of roots) {
    if (!existsSync(root)) continue;
    const builds = readdirSync(root).filter((d) => /^chromium-\d+$/.test(d)).sort((a, b) => Number(b.split('-')[1]) - Number(a.split('-')[1]));
    for (const build of builds) for (const parts of inside) out.push(join(root, build, ...parts));
  }
  return out;
}
const SYSTEM = [
  '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  '/Applications/Chromium.app/Contents/MacOS/Chromium',
  '/usr/bin/chromium', '/usr/bin/chromium-browser', '/usr/bin/google-chrome', '/usr/bin/google-chrome-stable',
];

/** The browser's path, and where it was found. Fails with a plain message when there is none. */
export function findBrowser() {
  for (const name of BROWSER_ENV) {
    const p = process.env[name];
    if (!p) continue;
    if (!existsSync(p)) throw new Error(`The environment variable ${name} names a browser that is not there: ${p}`);
    return { path: p, from: `the environment variable ${name}` };
  }
  for (const p of cacheCandidates()) if (existsSync(p)) return { path: p, from: 'the Playwright cache' };
  for (const p of SYSTEM) if (existsSync(p)) return { path: p, from: 'a system browser' };
  throw new Error(
    'No browser was found. The helper commands need Chromium or Chrome and never download one.\n' +
    `Set ${BROWSER_ENV[0]} to the path of a Chromium or Chrome program, or put one in the Playwright cache (~/.cache/ms-playwright/chromium-<build>/).`,
  );
}

export async function launch({ gpu = false } = {}) {
  const found = findBrowser();
  const browser = await chromium.launch(launchOptions(found.path, gpu));
  return { browser, found, version: browser.version(), drawing: gpu ? 'the graphics card (--gpu)' : 'software (SwiftShader)' };
}

/**
 * A browser on a profile folder of the caller's own (its Preferences as the caller wrote them, so a setting of
 * the browser itself can be set before it starts): one context, the fixed arguments of `launch`, software drawing.
 * Closing the context closes the browser. tools/save-states.mjs opens the browser that blocks all site data so.
 */
export async function launchProfile(dir, context = {}) {
  const found = findBrowser();
  // Context settings such as viewport and touch must not replace the process environment or launch policy.
  return chromium.launchPersistentContext(dir, { ...context, env: undefined, ...launchOptions(found.path) });
}

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.png': 'image/png', '.svg': 'image/svg+xml', '.woff2': 'font/woff2', '.txt': 'text/plain; charset=utf-8' };

/**
 * Serves dist/ on this machine alone. The server lives as long as the command that asked for it.
 *
 * WHAT IT SAYS ABOUT KEEPING A FILE (row O3018). By itself: `cache-control: no-store` with every file and no
 * validator, as it always did, so a browser asks again for a file each time the page asks. A host does not
 * (tools/lib/host-sends.mjs has the case): where a figure must be taken AS THE HOST SERVES, a slow-line
 * measure above all, hand it a record of what the host sent, made by `node tools/host-sends.mjs <address>`:
 *   - the option: `serveDist(dir, { sends: record })`; `{ sends: null }` is the default whatever the
 *     environment says;
 *   - or, for any command that serves the built site and gives no option, the environment variable
 *     SHOWCASE_HOST_SENDS=<the record's file>; one line on the error stream says that it is in force.
 * With a record each file goes out with the host's own `cache-control`, word for word (with none where the
 * host sent none), and with an `etag` where the host sent a validator; an asker that names that etag is
 * answered 304. A file the record does not hold goes out as by default and is named by `unheld()`.
 * NOT CARRIED: the host's packing (gzip, brotli): every file goes out unpacked, so a slow-line figure through this tool may still be slower than the host.
 * @param {string} [dir]
 * @param {{ sends?: object | null }} [options]
 */
export async function serveDist(dir = at('dist'), { sends = sendsFromEnv() } = {}) {
  if (!existsSync(join(dir, 'index.html'))) throw new Error('dist/ is not built. Run: npm run build');
  const record = sends === null ? null : sendsRecord(sends, sends.file ?? 'the record handed to serveDist');
  if (record !== null && typeof sends.file === 'string') console.error(`serveDist: every file goes out with what the host sent about keeping it (SHOWCASE_HOST_SENDS: ${sends.file}, ${Object.keys(record.files).length} files${record.measured?.at ? `, measured ${record.measured.at}` : ''}).`);
  const unheld = new Set();
  const server = createServer((req, res) => {
    const path = decodeURIComponent(new URL(req.url, 'http://x').pathname);
    let file = normalize(join(dir, path));
    if (!file.startsWith(dir + sep) && file !== dir) { res.writeHead(403).end(); return; }
    if (existsSync(file) && statSync(file).isDirectory()) file = join(file, 'index.html');
    if (!existsSync(file)) { res.writeHead(404).end('not found'); return; }
    const type = { 'content-type': TYPES[extname(file)] ?? 'application/octet-stream' };
    const under = relative(dir, file).split(sep).join('/');
    const row = record === null ? null : sendsOf(record, under);
    if (row === null) {
      if (record !== null) unheld.add(under);
      res.writeHead(200, { ...type, [HEADER]: DEFAULT_SAYS });
      res.end(readFileSync(file));
      return;
    }
    const bytes = readFileSync(file);
    // PICK (row O3018; the lead's order tb199 (3) of Dec 11, 2026, names no value for a validator): the etag is
    // this tool's own, the sha256 of the bytes it sends. Only ITS BEING THERE follows the host; the host's own
    // value is not carried, the files built on this machine not being the host's bytes for certain. Easy to
    // undo: this one line.
    const etag = row.validator ? `"${createHash('sha256').update(bytes).digest('hex')}"` : null;
    const keeping = { ...(row.says === null ? {} : { [HEADER]: row.says }), ...(etag === null ? {} : { etag }) };
    if (etag !== null && req.headers['if-none-match'] === etag) { res.writeHead(304, keeping).end(); return; }
    res.writeHead(200, { ...type, ...keeping });
    res.end(bytes);
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  const { port } = server.address();
  return { url: `http://127.0.0.1:${port}/`, close: () => new Promise((ok) => server.close(ok)), unheld: () => [...unheld].sort() };
}

/**
 * A fresh page on the built site, in a mode. The viewport is the window's size at a device scale
 * factor of 1. Every request that leaves this machine is refused and counted.
 */
export async function openPage(browser, baseUrl, { width, height, mode = 'capture', window: win = null, diagnostic = null } = {}) {
  const context = await browser.newContext({ viewport: { width, height }, deviceScaleFactor: 1, colorScheme: 'dark', reducedMotion: 'no-preference' });
  const outside = [];
  await context.route('**/*', (route) => {
    const url = route.request().url();
    if (url.startsWith(baseUrl) || url.startsWith('data:') || url.startsWith('blob:')) return route.continue();
    outside.push(url);
    return route.abort();
  });
  const page = await context.newPage();
  const faults = [];
  page.on('pageerror', (e) => faults.push(String(e.message ?? e)));
  page.on('console', (m) => { if (m.type() === 'error') faults.push(m.text()); });
  const q = new URLSearchParams({ mode });
  if (win) q.set('window', win);
  if (diagnostic) q.set('diagnostic', diagnostic);
  await page.goto(`${baseUrl}?${q}`, { waitUntil: 'load' });
  try {
    await page.evaluate(() => window.showcase.ready);
  } catch (e) {
    throw new Error(`The page did not become ready in mode ${mode}: ${String(e.message ?? e).split('\n')[0]}${faults.length ? `\n${faults.join('\n')}` : ''}`);
  }
  return { page, context, outside, faults, close: () => context.close() };
}

/** A PNG data address as bytes. */
export function pngBytes(dataUrl) {
  const head = 'data:image/png;base64,';
  if (!dataUrl.startsWith(head)) throw new Error('The page did not give a PNG.');
  return Buffer.from(dataUrl.slice(head.length), 'base64');
}

function git(...a) {
  const r = spawnSync('git', a, { cwd: at('.'), encoding: 'utf8' });
  return r.status === 0 ? r.stdout.trim() : null;
}

/** The record every output carries: code, machine and browser (kit/05, The helper commands). */
export function record(extra = {}) {
  const dirty = git('status', '--porcelain', '--untracked-files=no');
  return {
    commit: git('rev-parse', 'HEAD'),
    dirty: dirty === null ? null : dirty.length > 0,
    machine: { platform: platform(), arch: arch(), release: release(), cpus: cpus().length, cpu: cpus()[0]?.model ?? null, memoryGb: Math.round((totalmem() / 2 ** 30) * 10) / 10 },
    node: process.version,
    ...extra,
  };
}

/** Builds dist/ when it is missing or older than what it is made from. */
export function ensureBuilt() {
  const newest = (path) => {
    if (!existsSync(path)) return 0;
    const s = statSync(path);
    if (!s.isDirectory()) return s.mtimeMs;
    return Math.max(0, ...readdirSync(path).map((n) => newest(join(path, n))));
  };
  const built = existsSync(at('dist', 'index.html')) ? statSync(at('dist', 'index.html')).mtimeMs : 0;
  const source = Math.max(...['src', 'public', 'config', 'index.html', 'vite.config.ts', 'package-lock.json', 'tools/build.mjs', 'tools/plan-values.mjs'].map((p) => newest(at(p))));
  if (built >= source) return false;
  console.log('dist/ is missing or older than its sources: building.');
  const r = spawnSync(process.execPath, [at('tools', 'build.mjs')], { cwd: at('.'), stdio: 'inherit' });
  if (r.status !== 0) throw new Error('The build failed.');
  return true;
}
