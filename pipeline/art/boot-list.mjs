// THE BOOT LIST: the list the boot mark's fill is measured by, made at the build and typed into the built
// index.html (the lead's rulings of Dec 6, 2026, 5:18 and 6:26 AM MT: "the count is not typed; the page takes
// it from its own list"; "each file's size from the list made at the build; fill = bytes come / bytes of the
// list", "above 0 from the first file"). src/app/boot-mark.ts reads it (`listOf`) and fills the mark by it;
// tests/page/boot-mark.test.ts holds both by the build of a small made page (the lead's YES of 7:05 AM: the
// test makes no whole build); the real tree's list is held by tests/page/boot-mark-check.mjs on the built tree.
//
// What the list holds, and no number of it is typed:
//   page    the bytes of the built index.html itself, the list in it (the first file: it has come when its
//           mark is drawn, so the fill begins at its share);
//   first   each file the entry's own lines load, by the bundle's own graph and in its order (a file after the
//           files it imports): the entry's chunk with every chunk it imports, then the same of each chunk the
//           entry asks for later (`import()` in src/app/main.ts: the game, the save, the capture's calls);
//           and the face of the words;
//   beyond  the bytes the build foresees beyond those files before the first screen stands (below).
// What it does NOT hold: the files a screen asks for when it is laid (its layout, its pictures of the kit).
// Which they are is the window's family, the Text size and the save, known when the game's code has come.
// The page counts each of them when it has come.
//
// THE BYTES FORESEEN BEYOND THE LIST (the lead's rulings of Dec 6, 2026, 6:58 and 7:05 AM MT: the fill "may NOT
// stand full while files still come"; "the held share fills BY BYTES, the bytes foreseen from the kit's
// register"). PICK, taken by the lead at 7:05 AM: the pictures of the kit's rows that the first screen asks
// (`asked_by` holds its name), each file once, by the window whose rows weigh most (`window`: a row of another
// window is never loaded). The first screen's name is typed here once (`FIRST`; src/app/core.ts l.374, the
// screen the page begins at): a name, no number. A foresight, not the list: MEASURED Dec 6, 2026, 7:02 AM MT
// in the wide window, 1,227,631 bytes foreseen against 1,366,261 that came beyond the list (the Title's own
// pictures are others than the rows say, and its layouts and the engine's late scripts are in no register).
// The apps builder's made list of the first screen's files by family (the lead's row D) replaces it when it stands.
//
// PICK (src/ui/paint.ts l.420 to l.430: the kit takes the words' face with any first screen's pictures and
// the screen waits for it; the ruling names "the list made at the build" and not each file of it): the face
// is in the list, by the kit's own register (public/assets/ui/kit/register.json, `fonts.display.file`, an
// address under the kit's folder, src/ui/kit-register.ts l.224 `PACK`). To undo: `faceOf` and its one call.
//
// The plugin runs at the build alone (`apply: 'build'`): the dev server's page carries the word empty and its
// fill is left alone (no share is claimed that is not known).
import { existsSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** The mark's word that carries the list (src/app/boot-mark.ts `BOOT_LIST`). */
export const LIST_WORD = 'data-list';
/** The kit's folder under the page's, and its register in it (src/ui/kit-register.ts `PACK`, `REGISTER`). */
const KIT = 'assets/ui/';
const REGISTER = 'kit/register.json';
/** The screen the page begins at (src/app/core.ts l.374), as the register's rows name who asks for them. */
export const FIRST = 'title';
/** The built page. */
const PAGE = 'index.html';

// Reuse the packer's encoded lengths. No requests for extra manifests on Ride.
/** @param {string} publicDir @returns {Record<string, number>} */
export function ridePictureBytes(publicDir) {
  const sizes = {};
  for (const dir of [KIT, 'assets/items/', 'assets/mutations/']) {
    const path = join(publicDir, dir, 'pack.json');
    if (!existsSync(path)) continue;
    for (const { file, bytes } of JSON.parse(readFileSync(path, 'utf8')).sheets) {
      if (Number.isSafeInteger(bytes) && bytes > 0) sizes[dir + file] = bytes;
    }
  }
  return sizes;
}

/**
 * THE MOST A SCRIPT OF THE BUILD MAY BE, in bytes (the lead's ruling of Dec 6, 2026, 6:58 AM MT, C: "no script
 * over 1,000,000 B"): the mark fills a file at a time, so its longest stand is the largest first file coming.
 * A number of the build, no number of the game.
 */
export const SCRIPT_MOST = 1_000_000;
/**
 * A piece of the lists is cut near this many bytes of source.
 * PICK (the ruling names the most, not the cut): 700,000. The bundler cuts "close to" its figure and weighs the
 * source, not the script it writes, and one file is never cut: MEASURED on the T52 cut, the largest piece is one
 * file alone of 800,784 B (src/data/sound.json) and every other is under the pick. Easiest to undo: this line.
 */
const PIECE = 700_000;
/** The families of the layouts, the longest name first (a name may end as a shorter one does): the kit's rules name them. */
const FAMILIES = Object.keys(JSON.parse(readFileSync(new URL('../../src/data/ui/rules.json', import.meta.url), 'utf8')).shapes).sort((a, b) => b.length - a.length);
/** A layout of the tree: src/ui/layouts/<screen>/<moment>_<family>[_tNNN].json (src/ui/layouts.ts `layoutPath`). */
const LAYOUT = new RegExp(`[\\\\/]src[\\\\/]ui[\\\\/]layouts[\\\\/]([^\\\\/]+)[\\\\/]([^\\\\/]+)_(${FAMILIES.join('|')})(_t\\d+)?\\.json$`);
/**
 * THE DEVICES A MOMENT MAY BE THE TWIN OF, and the build's mark a twin's name ends with: the composer's own
 * words (the data's builder's pipeline/compose/device_twins.py `DEVICES`, `END`, on his head 62eab43d: a twin is
 * `<moment>_keys_not_approved`, the keyboard used last, or `<moment>_pad_not_approved`, a controller). Words of
 * the files' names, no number of the game; tests/page/boot-mark-scripts.test.ts holds them against that file
 * where the tree has it, and against the tree's own files.
 */
export const TWIN_DEVICES = ['keys', 'pad'];
export const TWIN_END = '_not_approved';
/**
 * A twin's moment: a name, then a device, then the mark or nothing.
 * PICK (the ruling names the device, not the mark): the mark may be absent. The mark falls when a moment is
 * approved, and a script should not move by that; and main holds such a moment today
 * (src/ui/layouts/remap_keys/capture_pad_*.json, the controller's prompt). Easiest to undo: the `?` of this line.
 * PICK (the data's builder's mail of Dec 11, 2026, 4:48 PM MT names two that end so and are no twins of his
 * maker: remap_keys/capture_pad_not_approved and teach_captions/teach_ride_keys_not_approved): they lie with
 * their device as well, being a controller's prompt and a keyboard's caption; the rule reads the name alone.
 * NOT CUT (the same mail): the planning's own moments of a device bear no such ending (pause_key_caps,
 * remap_keys key_caps and controller_caps, and others) and stay with the files of no device.
 */
const TWIN = new RegExp(`^.+_(${TWIN_DEVICES.join('|')})(?:${TWIN_END})?$`);
// Only these seven touch plates travel with the carried caption of the same hand,
// family and Text size. They are not device twins or a screen of their own.
const HAND_CAPTION = /[\\/]src[\\/]ui[\\/]laid[\\/]teach_captions[\\/]teach_(?:(?:first|second)_hand_touch_sideways_phone(?:_t125|_t150)?|first_hand_touch_ipad_t150)\.json$/;

/**
 * The script a layout lies in: one for each family, Text size and screen (the lead's ruling of Dec 6, 2026,
 * 9:29 AM MT: "BY SCREEN [...] one for each family, Text size and screen"), `layouts-<family>[_tNNN]-<screen>`,
 * and one more for each device that has twins on that screen, `layouts-<family>[_tNNN]-<screen>-<device>` (the
 * lead's ruling of Dec 11, 2026, 4:30 PM MT, wsb197: BY SCREEN "is widened, as a working pick: a layouts script
 * is named by family, Text size, screen and, where the moments of a screen are twins by device, the device, so
 * that a touch player loads no twin of a keyboard or a controller").
 * Null for a file that is no layout.
 * WHY BY DEVICE: the twins lay a screen's every moment two or three times, and a player holds one device at a
 * time. MEASURED Dec 11, 2026 on the data's builder's head 62eab43d (5,980 layouts; a build of its tree with this
 * file alone changed): by screen alone 546 scripts of layouts, the Store's twelve between 1,047,990 and
 * 1,891,707 B, each over `SCRIPT_MOST`; by device 741 scripts, the largest 639,992 B (the Bestiary's on the
 * computer, of no device) and the Store's largest 639,852 B.
 * WHY NOT ONE A FAMILY AND SIZE (the first ruling, 8:52 AM, 24 files): the app holds every bar of every family
 * and Text size (src/app/game.ts `everyBar`), so each family's whole file, 3.7 to 4.5 MB, was asked for by the
 * time the Title's line was quiet: 49 MB (MEASURED, pipeline/art/dev/files-asked-probe.mjs).
 * @param {string} id the file's whole path
 * @returns {string | null}
 */
export function layoutScript(id) {
  const carried = id.replace(HAND_CAPTION, tail => tail.replace('laid', 'layouts').replace('_touch_', '_'));
  const m = LAYOUT.exec(carried);
  if (m === null) return null;
  const device = TWIN.exec(m[2])?.[1];
  return `layouts-${m[3]}${m[4] ?? ''}-${m[1]}${device === undefined ? '' : `-${device}`}`;
}

/** The screens, the fusion helper and the relic table binding. Leave the layout loader and the lazy tables on their own seams.
 * @param {string} id
 * @returns {string | null}
 */
function screenScript(id) {
  if (/[\\/]src[\\/]ui[\\/]strip-words\.ts$/.test(id)) return 'strip';
  // The game asks the painter to draw the composed screens. The screens never import the painter.
  if (/[\\/]src[\\/]ui[\\/]paint\.ts$/.test(id)) return 'painter';
  if (/[\\/]src[\\/]ui[\\/](?:layouts|window-rule|face-table|laid-map)\.ts$/.test(id)) return null;
  return /[\\/]src[\\/](?:ui[\\/](?:[^\\/]+|binders[\\/].+)|sim[\\/]chests[\\/]after|data[\\/]relics)\.ts$/.test(id)
    ? 'screens' : null;
}

/**
 * THE BUILD'S SCRIPTS, CUT BY THE FOLDERS' SEAMS: what vite.config.ts gives the bundler as
 * `build.rollupOptions.output` (the lend of that word, the lead's mail of Dec 6, 2026, 8:28 AM MT). Without it
 * the bundler writes one script for each file a line asks for later (3,411 layouts, one each) and one for all
 * that the game's first lines share (2,235,442 B on T52's joined head 797e7172). The groups, the first that takes a file has it:
 *   layouts   each layout, by `layoutScript` (a family, a Text size, a screen and, for a twin, its device);
 *   library   the engine and what else comes from node_modules, kept apart by which entries ask for it (what a
 *             line asks for later stays later), each part with the files it asks for (the bundler's own way:
 *             MEASURED without it, the engine's first script asked at once for the parts that are for later);
 *   layouts   src/ui/layouts.ts, the map of every layout to its script and the largest file of code, with the
 *             one file of code it reads (src/ui/window-rule.ts, which reads a list alone): so the map asks for
 *             nothing of the game's script, which asks for the map;
 *   world     the painted world and the scenes (src/world, src/scenes), kept apart the same way: the page's own
 *             script reads a few files of them, and a script's first line waits for every script its first
 *             lines ask for. MEASURED with the world in one script: the page's script waited for 41 scripts of
 *             6,899,272 B and the mark's fill stood 6.9 s at 1,000,000 bytes a second before it was watched;
 *   screens   the screens and binders, not the app. Fusion alone asks for sim/chests/after.ts: leaving it
 *             with the app would send the screens back to the game. The cards read relics.items at
 *             import time, so the screens need the binding in data/relics.ts here too. Leave the JSON in
 *             the lists group and the late tables late;
 *   contract  the words the rules, the world and the screens share (src/sim/contract), one script whoever reads
 *             them. MEASURED without it on the head of T54 (e962ba75): a file of the contract that no rule reads
 *             (pieces.ts) was laid inside the game's script, and the world's script asked the game's for it;
 *   data      every other list (.json), kept apart as the library is, in pieces near `PIECE`.
 * What is in no group lies where the bundler lays it: the game's script (the app), the rules'.
 * WHY BY SEAMS: a script runs after the scripts its first lines ask for, so a cut is safe where the files of one
 * side never ask for the other's: a list asks for nothing, the library for the library alone, the world for
 * nothing of the screens or the app. MEASURED: a cut by size alone, across the folders, stopped the page at its
 * start ("Cannot read properties of undefined"). tests/page/boot-mark-scripts.test.ts holds the seams on the build.
 * @returns {{ codeSplitting: { groups: { name: string | ((id: string) => string | null), test?: RegExp, priority: number, entriesAware?: boolean, includeDependenciesRecursively?: boolean, maxSize?: number }[] } }}
 */
export function scripts() {
  return {
    codeSplitting: {
      groups: [
        { name: layoutScript, priority: 5 },
        { name: 'library', test: /[\\/]node_modules[\\/]/, priority: 4, entriesAware: true },
        { name: 'layouts', test: /[\\/]src[\\/]ui[\\/](?:layouts|window-rule)\.ts$/, priority: 3, includeDependenciesRecursively: false },
        { name: 'world', test: /[\\/]src[\\/](?:world|scenes)[\\/].*\.ts$/, priority: 3, entriesAware: true, includeDependenciesRecursively: false },
        { name: screenScript, priority: 3, entriesAware: true, includeDependenciesRecursively: false },
        { name: 'contract', test: /[\\/]src[\\/]sim[\\/]contract[\\/].*\.ts$/, priority: 2, includeDependenciesRecursively: false },
        { name: 'data', test: /\.json$/, priority: 1, entriesAware: true, maxSize: PIECE },
      ],
    },
  };
}

/** The bytes of a file of the bundle by its own text (a made-up bundle's; the build's files are weighed as written). */
function codeBytes(file) {
  if (file.type === 'chunk') return Buffer.byteLength(file.code);
  return typeof file.source === 'string' ? Buffer.byteLength(file.source) : file.source.length;
}

/**
 * The files the entry's own lines load, each with its bytes: the entry's chunk and every chunk it imports,
 * then each chunk the entry asks for later with every chunk that one imports. A file stands after the files
 * it imports (the order the browser runs them in), and once.
 * @param {{ fileName: string, imports: string[], dynamicImports: string[] }} entry the page's entry chunk
 * @param {Record<string, { type: string, fileName: string, code?: string, source?: string | Uint8Array, imports?: string[] }>} bundle
 * @param {(file: { type: string, fileName: string, code?: string, source?: string | Uint8Array }) => number} [bytesOf] a file's bytes; the plugin weighs the written file
 * @returns {Record<string, number>}
 */
export function firstOf(entry, bundle, bytesOf = codeBytes) {
  /** @type {Record<string, number>} */
  const first = {};
  const seen = new Set();
  const walk = (name, from) => {
    if (seen.has(name)) return;
    seen.add(name);
    const file = bundle[name];
    if (file === undefined) throw new Error(`boot-list: ${from} imports ${name}, which is no file of the bundle`);
    for (const i of file.imports ?? []) walk(i, name);
    first[name] = bytesOf(file);
  };
  seen.add(entry.fileName);
  for (const i of entry.imports) walk(i, entry.fileName);
  first[entry.fileName] = bytesOf(bundle[entry.fileName] ?? { type: 'chunk', ...entry });
  for (const later of entry.dynamicImports) walk(later, entry.fileName);
  return first;
}

/**
 * The face of the words as the kit's register names it: its address from the page's folder and its bytes.
 * @param {string} publicDir the folder the build copies whole beside the page
 * @returns {Record<string, number>}
 */
export function faceOf(publicDir) {
  const register = join(publicDir, KIT, REGISTER);
  if (!existsSync(register)) throw new Error(`boot-list: the kit's register is not at ${register}`);
  const file = JSON.parse(readFileSync(register, 'utf8'))?.fonts?.display?.file;
  if (typeof file !== 'string' || file === '') throw new Error(`boot-list: ${register} names no face (fonts.display.file)`);
  const at = join(publicDir, KIT, file);
  if (!existsSync(at)) throw new Error(`boot-list: the face ${KIT}${file} of the kit's register is not in ${publicDir}`);
  return { [`${KIT}${file}`]: statSync(at).size };
}

/**
 * The bytes foreseen beyond the list: the pictures of the register's rows that the first screen asks, each
 * file once, for the window whose rows weigh most.
 * @param {string} publicDir the folder the build copies whole beside the page
 * @returns {number}
 */
export function beyondOf(publicDir) {
  const register = join(publicDir, KIT, REGISTER);
  if (!existsSync(register)) throw new Error(`boot-list: the kit's register is not at ${register}`);
  const rows = Object.values(JSON.parse(readFileSync(register, 'utf8'))?.parts ?? {}).filter((row) => Array.isArray(row?.asked_by) && row.asked_by.includes(FIRST) && typeof row.file === 'string');
  if (rows.length === 0) throw new Error(`boot-list: no row of ${register} is asked by the screen "${FIRST}"; the bytes beyond the list cannot be foreseen`);
  const windowsOf = (row) => (row.window === undefined ? [] : [row.window].flat());
  /** Every window a row names; one window of no name where none names any. */
  const windows = [...new Set(rows.flatMap(windowsOf))];
  const weigh = (window) => {
    const files = new Set(rows.filter((row) => row.window === undefined || windowsOf(row).includes(window)).map((row) => row.file));
    let bytes = 0;
    for (const file of files) {
      const at = join(publicDir, KIT, file);
      if (!existsSync(at)) throw new Error(`boot-list: the picture ${KIT}${file} of the kit's register is not in ${publicDir}`);
      bytes += statSync(at).size;
    }
    return bytes;
  };
  return Math.max(...(windows.length === 0 ? [null] : windows).map(weigh));
}

/**
 * The share of the whole the page itself is, as src/app/boot-mark.ts `watchBoot` says it and its fill writes it:
 * the whole is the page, the list, the bytes foreseen, and the standing itself (as many bytes as the page's own).
 */
const widthOf = (page, first, beyond) => `${Math.min(1, page / (page + Object.values(first).reduce((n, b) => n + b, 0) + beyond + page)) * 100}%`;

/**
 * The page with the list typed into its mark and the fill begun at the page's own share. The page's bytes
 * are the made page's: the list is typed, the page weighed, and typed again until the bytes it says are its own.
 * @param {string} html the page as the build has it
 * @param {Record<string, number>} first
 * @param {number} beyond the bytes foreseen beyond the list
 * @returns {string}
 */
export function listInto(html, first, beyond) {
  const word = ` ${LIST_WORD}=""`;
  const mark = /<div id="boot"[^>]*>/.exec(html)?.[0];
  if (mark === undefined || mark.split(word).length !== 2) throw new Error(`boot-list: the page holds no mark with the word${word} once`);
  if (Object.keys(first).length === 0) throw new Error('boot-list: the list names no file');
  if (!Number.isFinite(beyond) || beyond < 0) throw new Error('boot-list: the bytes foreseen beyond the list are no bytes');
  const fill = '<i></i>';
  const from = html.indexOf(mark);
  if (html.indexOf(fill, from) === -1) throw new Error('boot-list: the mark holds no fill');
  /** The page that says `page` bytes of itself, with so many spaces after its list (the watch reads the list past them). */
  const typed = (page, spaces = 0) => {
    const list = JSON.stringify({ page, first, beyond }).replaceAll('&', '&amp;').replaceAll("'", '&#39;') + ' '.repeat(spaces);
    const head = html.slice(0, from) + mark.replace(word, ` ${LIST_WORD}='${list}'`);
    return head + html.slice(from + mark.length).replace(fill, `<i style="width:${widthOf(page, first, beyond)}"></i>`);
  };
  let page = Buffer.byteLength(html);
  for (let tries = 0; tries < 8; tries += 1) {
    const made = typed(page);
    const bytes = Buffer.byteLength(made);
    if (bytes === page) return made;
    page = bytes;
  }
  // THE BYTES CHASE EACH OTHER (found Dec 6, 2026, 8:46 AM MT; a build stopped here): the fill's width is made of
  // the page's bytes and has as many letters as its number has digits, so a page of N bytes may say a width that
  // makes it N + 1 bytes and one of N + 1 a width that makes it N. Then the page is made to say a few bytes more
  // than it would hold, and spaces after the list fill it to the bytes it says: the first such page is taken.
  for (let more = 0; more < 64; more += 1) {
    const bare = Buffer.byteLength(typed(page + more));
    if (bare <= page + more) return typed(page + more, page + more - bare);
  }
  throw new Error('boot-list: the page\'s own bytes did not settle');
}

/**
 * The entry the list is made for: the games page's (`index.html`).
 * A build of one entry (the showcase build) has that one, as before, and the page is not asked. A build of more
 * (the proof build of `npm run packs`, src/packs/build/build.mjs: index.html and the packs page together) has
 * the one whose file a script of the built index.html names; where the page names none or more than one of
 * them the build stops, so a list is never made for the wrong page.
 * PICK (the lead's order of Dec 7, 2026, 4:56 AM MT: "what the proof page needs you pick and say"): the other
 * page gets NO list and is not touched. The list is read by the boot mark alone (src/app/boot-mark.ts), which
 * index.html types and the packs page does not; its files come as they did before this plugin.
 * @template {{ fileName: string }} E
 * @param {string} html the built index.html
 * @param {E[]} entries the bundle's entry chunks, one at the least
 * @returns {E}
 */
export function entryOf(html, entries) {
  if (entries.length === 1) return entries[0];
  const named = [...html.matchAll(/<script\b[^>]*\bsrc="([^"]+)"/gi)].map((m) => m[1]);
  const own = entries.filter((entry) => named.some((src) => src === entry.fileName || src.endsWith(`/${entry.fileName}`)));
  if (own.length !== 1) throw new Error(`boot-list: the build has ${entries.length} entries and ${PAGE} names ${own.length} of them; the list is made for the one entry of ${PAGE}`);
  return own[0];
}

/**
 * Vite's plugin: at the build, the list into the built index.html.
 * In a build of two pages the list is made for index.html's entry alone (`entryOf`).
 * When every file is written (`writeBundle`), not before: MEASURED Dec 6, 2026, 6:57 AM MT, three scripts of the
 * first list (the entry, the game's, the engine's) are not yet at their last bytes when the page is made
 * (`transformIndexHtml`): the bundler types the lists of what each `import()` brings after it. So each file
 * is weighed where it lies, and the page is typed again in its place.
 */
export function bootList() {
  let publicDir = '';
  return {
    name: 'boot-list',
    apply: 'build',
    configResolved(config) { publicDir = config.publicDir; },
    writeBundle(options, bundle) {
      const dir = options.dir;
      const entries = Object.values(bundle).filter((file) => file.type === 'chunk' && file.isEntry);
      if (dir === undefined || entries.length === 0) throw new Error(`boot-list: the build has ${entries.length} entries${dir === undefined ? ' and no folder' : ''}; the list is made for one page`);
      const page = join(dir, PAGE);
      if (!existsSync(page)) throw new Error(`boot-list: the build wrote no ${PAGE} into ${dir}`);
      const html = readFileSync(page, 'utf8');
      const first = firstOf(entryOf(html, entries), bundle, (file) => statSync(join(dir, file.fileName)).size);
      writeFileSync(page, listInto(html, { ...first, ...faceOf(publicDir) }, beyondOf(publicDir)));
    },
  };
}
