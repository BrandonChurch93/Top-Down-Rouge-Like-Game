// The app's icon on its road (the mapper's row O882; the lead's order of Dec 4, 2026, 9:11 PM MT): the page
// names the kit's pictures for a browser's tab and for a home screen of iOS, and the built site holds them.
//
// What is asked is read from the plan and typed nowhere here: game-plan/SCREENS-menus.md, "### UI9-4: chosen
// app icon" (the list game-plan/LEAD-RULINGS.md, LR159, gives to that section): "`180x180`
// `apple-touch-icon.png` for Safari home-screen bookmarks", "`32x32` and `16x16` PNG favicons", and "Web app
// manifest (`manifest.webmanifest`) and browser tabs: separate `purpose` `maskable` (`512x512` and `192x192`
// ...) and `purpose` `any` (`512x512` and `192x192` ...) entries, never combined on one entry as
// `any maskable`". Which file is which is the kit's own record, assets-src/ui-kit/icon/icon.json (written by
// the kit's make.py): a row's `ships` is its place under assets/ui/ in the built site, with its size, its
// bytes and its sha256. Nothing of the kit's pictures is made or changed here.
//
// PICK (the lead's order, (2): "a web manifest if and only if the plan asks one ... where the plan is silent
// on a field, leave the field out"): the plan asks one by naming it and its four entries (SCREENS-menus.md,
// the same section, the line "Web app manifest (`manifest.webmanifest`) and browser tabs"; LR159: "separate
// `purpose` `maskable` and `purpose` `any` web app manifest PNG entries at `512x512` and `192x192`"). The
// plan names of an entry its purpose and its size, and a picture is named by its path: so the manifest holds
// `icons` alone, each entry `src`, `sizes` and `purpose` alone. Every other field (name, short_name,
// start_url, display, the colours, orientation, scope, id, and an entry's `type`) is left out: the plan says
// nothing of them. game-plan/STORES.md is silent on a web manifest (its section 4, l.181, asks the 1024 px
// file alone). Easy to undo: the line of index.html and public/manifest.webmanifest, and the last block here.
//
// The manifest is written by this file and never by hand: PAGE_ICON_WRITE=1 npx vitest run tests/page
import { execFile } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { checkSite, loadedPaths } from '../../tools/hostcheck.mjs';
import { pictureFacts } from '../../tools/lib/png.mjs';

const run = promisify(execFile);

/**
 * The time limits, in milliseconds, each named (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on
 * the runner's own). READ_MS: a test that reads carried files and decodes pictures. BUILD_MS: the one bundle
 * of the real site, made before the tests of the built page (MEASURED alone, Dec 4, 2026: 11 seconds).
 */
const READ_MS = 60_000;
const BUILD_MS = 240_000;

const ROOT = join(import.meta.dirname, '..', '..');
const PAGE = 'index.html';
const PLAN = 'game-plan/SCREENS-menus.md';
const PLAN_HEAD = '### UI9-4: chosen app icon';
const RECORD = 'assets-src/ui-kit/icon/icon.json';
/** Where a row's `ships` lies in the site (the record's own note: "its place under assets/ui/ in the built site"). */
const SHIPS_UNDER = 'assets/ui/';
/** The site's own folder of what ships as it lies (kit/05-ARCHITECTURE.md l.36). */
const PUBLIC = 'public';
/** The built site of this test alone: under out/work (ignored), a folder of this process. */
const BUILT = join(ROOT, 'out', 'work', 'page-icon', String(process.pid));
/** HTML's own word for a tab's icon; the home screen's is the plan's file name without its ending. */
const TAB = 'icon';
const MANIFEST = 'manifest';

const text = (...rel: string[]) => readFileSync(join(ROOT, ...rel), 'utf8');
const sha256 = (bytes: Uint8Array) => createHash('sha256').update(bytes).digest('hex');

// ---------------------------------------------------------------------------------------------
// What the plan asks.

/** The plan's section of the icon: from its head to the next head of its rank or higher. */
function planSection(): string {
  const all = text(PLAN);
  const from = all.indexOf(`\n${PLAN_HEAD}\n`);
  if (from === -1) throw new Error(`${PLAN} holds no "${PLAN_HEAD}"`);
  const rest = all.slice(from + 1 + PLAN_HEAD.length);
  const end = rest.search(/\n#{1,3} /);
  return end === -1 ? rest : rest.slice(0, end);
}

type Asked = {
  /** A line of the page: its `rel` and the side of its square picture in px. */
  lines: { rel: string; px: number }[];
  /** The manifest's name and its entries, in the plan's order. */
  manifest: { name: string; entries: { purpose: string; px: number }[]; never: string };
};

function asked(): Asked {
  const plan = planSection();
  const square = (w: string, h: string, where: string): number => {
    if (w !== h) throw new Error(`${PLAN}: ${where} is not a square (${w}x${h})`);
    return Number(w);
  };
  const home = /`(\d+)x(\d+)` `([a-z-]+)\.png` for Safari home-screen bookmarks/.exec(plan);
  const tab = /`(\d+)x(\d+)` and `(\d+)x(\d+)` PNG favicons/.exec(plan);
  const named = /Web app manifest \(`([^`]+)`\) and browser tabs/.exec(plan);
  const purposes = [...plan.matchAll(/`purpose` `([a-z]+)` \(`(\d+)x(\d+)` and `(\d+)x(\d+)`/g)];
  const never = /never combined on one entry as `([a-z ]+)`/.exec(plan);
  if (!home || !tab || !named || purposes.length === 0 || !never) throw new Error(`${PLAN}, "${PLAN_HEAD}": the list's lines moved under this test`);
  return {
    lines: [
      { rel: TAB, px: square(tab[1]!, tab[2]!, 'the first favicon') },
      { rel: TAB, px: square(tab[3]!, tab[4]!, 'the second favicon') },
      { rel: home[3]!, px: square(home[1]!, home[2]!, 'the home screen\'s icon') },
    ],
    manifest: {
      name: named[1]!,
      entries: purposes.flatMap((m) => [
        { purpose: m[1]!, px: square(m[2]!, m[3]!, `the first ${m[1]} entry`) },
        { purpose: m[1]!, px: square(m[4]!, m[5]!, `the second ${m[1]} entry`) },
      ]),
      never: never[1]!,
    },
  };
}

// ---------------------------------------------------------------------------------------------
// The kit's record.

type Row = { file: string; size: [number, number]; bytes: number; sha256: string; for: string; ships?: string };
const rows = (): Row[] => (JSON.parse(text(RECORD)) as { exports: Row[] }).exports;
/** The row whose picture ships at this path of the site, or nothing. */
const rowAt = (path: string): Row | undefined => rows().find((r) => typeof r.ships === 'string' && `${SHIPS_UNDER}${r.ships}` === path);
/** The one row the record gives to the manifest for a purpose and a size. */
function rowFor(purpose: string, px: number): Row {
  const found = rows().filter((r) => typeof r.ships === 'string' && new RegExp(`\\bmanifest\\b.*\\bpurpose ${purpose}$`).test(r.for) && r.size[0] === px && r.size[1] === px);
  if (found.length !== 1) throw new Error(`${RECORD}: ${found.length} rows that ship for the manifest, purpose ${purpose}, ${px} px`);
  return found[0]!;
}

// ---------------------------------------------------------------------------------------------
// A page's lines.

type Line = { rel: string; sizes: string | null; href: string };
/** Every <link> of a page that names an icon or a manifest. */
function iconLines(html: string): Line[] {
  const out: Line[] = [];
  for (const m of html.matchAll(/<link\b([^>]*)>/gi)) {
    const attr = (name: string) => new RegExp(`\\b${name}\\s*=\\s*"([^"]*)"`, 'i').exec(m[1]!)?.[1] ?? null;
    const rel = (attr('rel') ?? '').trim().toLowerCase();
    if (rel.split(/\s+/).some((word) => word === TAB || word.endsWith(`-${TAB}`) || word === MANIFEST)) out.push({ rel, sizes: attr('sizes'), href: attr('href') ?? '' });
  }
  return out;
}
const lineOf = (html: string, a: { rel: string; px: number }): Line | undefined => iconLines(html).find((l) => l.rel === a.rel && l.sizes === `${a.px}x${a.px}`);
/** A path as it is typed, read from the page's own folder: relative, with no scheme, no host and no root. */
const RELATIVE = /^\.\/[A-Za-z0-9._/-]+$/;
const inSite = (href: string) => href.replace(/^\.\//, '');

/** A picture's file against the size asked of it, the size its name says and the kit's record. */
function holdPicture(file: string, path: string, px: number): void {
  expect(existsSync(file), `${path} is there`).toBe(true);
  const bytes = readFileSync(file);
  const facts = pictureFacts(bytes);
  expect([facts.width, facts.height], `${path} is ${px} px square`).toEqual([px, px]);
  const says = /-(\d+)\.png$/.exec(path);
  if (says) expect(Number(says[1]), `${path}: the size its name says`).toBe(px);
  const row = rowAt(path);
  expect(row, `${path} is a picture of the kit's record that ships`).toBeDefined();
  expect(row!.size, `${path}: the record's size`).toEqual([px, px]);
  expect([bytes.length, sha256(bytes)], `${path}: the record's bytes`).toEqual([row!.bytes, row!.sha256]);
}

// ---------------------------------------------------------------------------------------------
// The manifest the plan asks, from the plan and the record alone.

const manifestWanted = () => ({
  icons: asked().manifest.entries.map((e) => ({ src: `./${SHIPS_UNDER}${rowFor(e.purpose, e.px).ships}`, sizes: `${e.px}x${e.px}`, purpose: e.purpose })),
});
const manifestText = () => `${JSON.stringify(manifestWanted(), null, 2)}\n`;
const manifestFile = () => join(ROOT, PUBLIC, asked().manifest.name);
if (process.env.PAGE_ICON_WRITE === '1') writeFileSync(manifestFile(), manifestText());

// ---------------------------------------------------------------------------------------------

describe('the page as it is typed names the app\'s icon (LR159; O882)', () => {
  it('names exactly the plan\'s icons: the tab\'s two sizes and the home screen\'s one, and no empty icon', () => {
    const page = iconLines(text(PAGE)).filter((l) => l.rel !== MANIFEST).map((l) => `${l.rel} ${l.sizes}`).sort();
    expect(page).toEqual(asked().lines.map((a) => `${a.rel} ${a.px}x${a.px}`).sort());
  }, READ_MS);

  it('names each by a relative path', () => {
    for (const a of asked().lines) expect(lineOf(text(PAGE), a)?.href, `${a.rel} ${a.px}`).toMatch(RELATIVE);
  }, READ_MS);

  it('names each as a picture of the kit\'s record that ships, of the size its line and its name say, byte for byte', () => {
    for (const a of asked().lines) {
      const line = lineOf(text(PAGE), a);
      expect(line, `${a.rel} ${a.px}`).toBeDefined();
      const path = inSite(line!.href);
      holdPicture(join(ROOT, PUBLIC, path), path, a.px);
    }
  }, READ_MS);
});

describe('the built page names the app\'s icon and the built site holds it', () => {
  let page = '';
  beforeAll(async () => {
    mkdirSync(BUILT, { recursive: true });
    // The runner's own NODE_ENV is not the build's: the bundle is the one `npm run build` makes (step 3 of tools/build.mjs).
    const env = { ...process.env };
    delete env.NODE_ENV;
    await run(process.execPath, [join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--outDir', BUILT, '--emptyOutDir', '--logLevel', 'error'], { cwd: ROOT, env, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    page = readFileSync(join(BUILT, PAGE), 'utf8');
  }, BUILD_MS);
  afterAll(() => rmSync(BUILT, { recursive: true, force: true }));

  it('the build keeps each line as it is typed: the same rel, size and relative path', () => {
    const typed = iconLines(text(PAGE));
    expect(typed.length).toBeGreaterThan(0);
    expect(iconLines(page)).toEqual(typed);
    for (const a of asked().lines) expect(lineOf(page, a)?.href, `${a.rel} ${a.px}`).toMatch(RELATIVE);
  }, READ_MS);

  it('every picture the built page names is in the built site, of the size its line and its name say, byte for byte the kit\'s', () => {
    for (const a of asked().lines) {
      const line = lineOf(page, a);
      expect(line, `${a.rel} ${a.px}`).toBeDefined();
      const path = inSite(line!.href);
      holdPicture(join(BUILT, path), path, a.px);
    }
  }, READ_MS);

  it('the host check reads each of them as a path the page loads and finds no path and no address at fault', () => {
    const loaded = loadedPaths(page, 'html').map((p: { path: string }) => p.path);
    for (const a of asked().lines) expect(loaded, `${a.rel} ${a.px}`).toContain(lineOf(page, a)?.href);
    const site = checkSite(BUILT);
    expect(site.pathFaults).toEqual([]);
    expect(site.addressFaults).toEqual([]);
  }, READ_MS);

  it('the manifest is in the built site as it is carried, named by the built page, and each entry\'s picture is there, of the size the entry and its name say', () => {
    const name = asked().manifest.name;
    expect(loadedPaths(page, 'html').map((p: { path: string }) => p.path)).toContain(`./${name}`);
    expect(existsSync(join(BUILT, name)), `${name} is in the built site`).toBe(true);
    expect(readFileSync(join(BUILT, name), 'utf8')).toBe(manifestText());
    const held = JSON.parse(readFileSync(join(BUILT, name), 'utf8')) as { icons: { src: string; sizes: string; purpose: string }[] };
    expect(held.icons.length).toBe(asked().manifest.entries.length);
    for (const e of held.icons) {
      expect(e.src, e.src).toMatch(RELATIVE);
      const px = Number(e.sizes.split('x')[0]);
      expect(e.sizes).toBe(`${px}x${px}`);
      holdPicture(join(BUILT, inSite(e.src)), inSite(e.src), px);
    }
  }, READ_MS);
});

describe('the web manifest holds the plan\'s entries and nothing more (PICK: the plan asks one by naming it)', () => {
  it('index.html names one manifest, of the plan\'s name, by a relative path', () => {
    const lines = iconLines(text(PAGE)).filter((l) => l.rel === MANIFEST);
    expect(lines.map((l) => l.href)).toEqual([`./${asked().manifest.name}`]);
  }, READ_MS);

  it('the carried manifest is the one written from the plan\'s list and the kit\'s record: icons alone; an entry is its src, its sizes and its purpose alone', () => {
    expect(existsSync(manifestFile()), `${PUBLIC}/${asked().manifest.name} is there`).toBe(true);
    expect(readFileSync(manifestFile(), 'utf8')).toBe(manifestText());
    const held = JSON.parse(readFileSync(manifestFile(), 'utf8')) as Record<string, unknown>;
    expect(Object.keys(held)).toEqual(['icons']);
    for (const e of held.icons as Record<string, unknown>[]) expect(Object.keys(e)).toEqual(['src', 'sizes', 'purpose']);
  }, READ_MS);

  it('holds each purpose of the plan at each of its sizes once, and no entry combines two purposes', () => {
    const want = asked().manifest;
    const held = (JSON.parse(readFileSync(manifestFile(), 'utf8')) as { icons: { sizes: string; purpose: string }[] }).icons;
    expect(held.map((e) => `${e.purpose} ${e.sizes}`)).toEqual(want.entries.map((e) => `${e.purpose} ${e.px}x${e.px}`));
    expect(new Set(want.entries.map((e) => `${e.purpose} ${e.px}`)).size, 'the plan asks no entry twice').toBe(want.entries.length);
    for (const e of held) {
      expect(e.purpose, 'one word').toMatch(/^[a-z]+$/);
      expect(e.purpose).not.toBe(want.never);
    }
  }, READ_MS);
});
