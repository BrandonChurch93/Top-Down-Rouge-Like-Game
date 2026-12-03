// The game's page for the walk and the judged list's views: the built site in the driven drive, opened at
// one window of config/showcase.json, read through window.showcase (src/capture/game-interface.ts) alone.
// No number of the game is typed here: the windows are config/showcase.json's, their touch and device scale
// the plan's reference shapes (through windowSpecs of the play proof), the address the play proof's seam.
import { createHash } from 'node:crypto';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname } from 'node:path';
import { at, readJson } from '../lib.mjs';
import { pngBytes } from '../browser.mjs';
import { SEAM, windowSpecs } from '../playproof.mjs';
import { windowsOf } from '../../src/core/config.mjs';

/** The names of the game's windows, in the config's order: `formats.game` where it stands, else the keys of `windows`. */
export function windowNames(cfg = readJson('config/showcase.json')) {
  const keys = Object.keys(windowsOf(cfg));
  const listed = Array.isArray(cfg.formats?.game) ? cfg.formats.game.filter((n) => keys.includes(n)) : [];
  return listed.length ? listed : keys;
}

/**
 * The windows asked for by name (all when none is named), as { name, width, height, touch, deviceScale }.
 * @param {string[] | null} [names]
 * @param {object} [cfg]
 */
export function windowsAsked(names = null, cfg = readJson('config/showcase.json')) {
  const all = windowNames(cfg);
  const asked = names === null || names.length === 0 ? all : names;
  const unknown = asked.filter((n) => !all.includes(n));
  if (unknown.length) throw new Error(`There is no window "${unknown.join('", "')}" in config/showcase.json. The windows are: ${all.join(', ')}.`);
  return windowSpecs(asked);
}

/** A call of window.showcase, by name. */
export function call(page, name, ...given) {
  return page.evaluate(([n, a]) => window.showcase[n](...a), [name, given]);
}

/**
 * A fresh page of the built site with the game in the driven drive, at a window. The viewport is the
 * window's size in device pixels at a device scale factor of 1 (Phase 0's convention). Every request that
 * leaves this machine is refused and counted. Throws when the page lacks a call of `needs`.
 * @param {import('playwright-core').Browser} browser
 * @param {string} baseUrl
 * @param {{ name: string, width: number, height: number, touch?: boolean }} window
 * @param {{ needs?: string[] }} [options]
 */
export async function openGamePage(browser, baseUrl, window, options = {}) {
  const needs = options.needs ?? [];
  const context = await browser.newContext({
    viewport: { width: window.width, height: window.height }, deviceScaleFactor: 1, hasTouch: window.touch === true,
    colorScheme: 'dark', reducedMotion: 'no-preference',
  });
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
  const address = SEAM.url(window.name);
  try {
    await page.goto(`${baseUrl}${address}`, { waitUntil: 'load' });
    await page.evaluate(() => window.showcase.ready);
    const missing = await page.evaluate((names) => names.filter((n) => typeof window.showcase[n] !== 'function'), needs);
    if (missing.length) throw new Error(`window.showcase lacks ${missing.join(', ')}: the app is not in this build, or it does not call installGameInterface (src/capture/game-interface.ts)`);
  } catch (e) {
    await context.close();
    throw new Error(`The page at ${address} did not open as the game's: ${String(e.message ?? e).split('\n')[0]}${faults.length ? ` (${faults.join('; ')})` : ''}`);
  }
  return { page, context, outside, faults, address, close: () => context.close() };
}

const PNG_HEAD = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
/** Where a PNG keeps its width and its height: after the eight bytes of its head and the eight of its first chunk's length and name. */
const PNG_WIDTH_AT = 16;
const PNG_HEIGHT_AT = 20;

/** The width and height a PNG says it has, read from its first chunk. Throws on bytes that are no PNG. */
export function pngSize(bytes) {
  if (bytes.length < PNG_HEIGHT_AT + 4 || PNG_HEAD.some((b, i) => bytes[i] !== b) || bytes.toString('latin1', 12, PNG_WIDTH_AT) !== 'IHDR') throw new Error('These bytes are no PNG.');
  return { width: bytes.readUInt32BE(PNG_WIDTH_AT), height: bytes.readUInt32BE(PNG_HEIGHT_AT) };
}

export const sha256 = (bytes) => createHash('sha256').update(bytes).digest('hex');

/**
 * One picture of the game as it stands, written as a PNG. Gives { file, bytes, sha256, width, height }.
 * `options` are gamePng's (the interface on or off, the alpha of the drawing).
 */
export async function keepStill(page, file, options = {}) {
  const bytes = pngBytes(await call(page, 'gamePng', options));
  const size = pngSize(bytes);
  mkdirSync(dirname(at(file)), { recursive: true });
  writeFileSync(at(file), bytes);
  return { file, bytes: bytes.length, sha256: sha256(bytes), ...size };
}
