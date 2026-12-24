// THE BUILD'S SCRIPTS ARE CUT BY THE FOLDERS' SEAMS (the lead's rulings of Dec 6, 2026: 6:58 AM MT, C: "no
// script over 1,000,000 B"; 8:52 AM: C "as you put it", with the layouts' rule in the same rev under the lend
// of build.rollupOptions of vite.config.ts; 9:29 AM: the layouts "BY SCREEN, your pick (546 files, one for each
// family, Text size and screen) [...] with C cut by the folders' seams as you measured"; Dec 11, 2026, 4:30 PM,
// wsb197: BY SCREEN "is widened, as a working pick: a layouts script is named by family, Text size, screen and,
// where the moments of a screen are twins by device, the device, so that a touch player loads no twin of a
// keyboard or a controller").
// WHY: the mark of the first screen fills as the files come, a file at a time (src/app/boot-mark.ts), so its
// longest stand is the largest file of the first list coming with no count between: MEASURED on the T52 cut,
// 2.3 to 2.6 s at 1,000,000 B a second while one script of 2,210,777 B came. And the layouts lay one in a script
// of its own, 3,411 scripts on the host, of which a ride's first minutes asked 241.
// HELD HERE, on the game's own build (the bundler's, in a process of its own, as `npm run build` makes it):
//   1. no script of the build is over `SCRIPT_MOST`;
//   2. the layouts lie one script a family, Text size, screen and device, named
//      `layouts-<family>[_tNNN]-<screen>[-<device>]`, and no layout lies in any other script;
//   3. the seams: the painted world's script asks nothing of the game's (the screens' and the app's), the
//      library's scripts ask nothing but the library's, and a script of lists asks for no script of code: a cut
//      that crosses a seam can stop the page at its start (MEASURED: a cut by size alone, with no seam, did);
//   4. the page's list still names every script its first lines load, each by its bytes.
//   5. what the page's own script asks for before its first line runs is no more than one script may be;
//   6. what a line asks for later stays later: the library and the lists are cut by who asks for them, and the
//      layouts' map holds no list (the sweep of Dec 11, 2026).
// That the built page STANDS and rides is the browser's to say: tests/page/boot-mark-check.mjs and
// pipeline/art/dev/files-asked-probe.mjs on a build. No number of the game is typed here.
import { execFile } from 'node:child_process';
import { existsSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { promisify } from 'node:util';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { layoutScript, LIST_WORD, SCRIPT_MOST, scripts, TWIN_DEVICES, TWIN_END } from '../../pipeline/art/boot-list.mjs';

const run = promisify(execFile);
/** The runner's own patience with a build of the game, in ms: no number of the game. */
const BUILD_MS = 240_000;
const ROOT = join(import.meta.dirname, '..', '..');
const LAYOUTS = join(ROOT, 'src', 'ui', 'layouts');
const FAMILIES = Object.keys((JSON.parse(readFileSync(join(ROOT, 'src', 'data', 'ui', 'rules.json'), 'utf8')) as { shapes: Record<string, unknown> }).shapes);
/** The bundler's mark of a script's content: a hyphen and so many letters before `.js` (the bundler's own length; a letter of it may be a hyphen). */
const MARKED = '-'.length + 8 + '.js'.length;
/** A script's name without that mark. */
const bare = (file: string): string => file.slice(0, file.length - MARKED);
/** The composer's own file of the device twins, where the tree holds it (the data's builder's; it names the devices and the end). */
const COMPOSER = join(ROOT, 'pipeline', 'compose', 'device_twins.py');

describe('the names of the layouts\' scripts', () => {
  it('reads the families of the kit\'s rules, and there is more than one', () => {
    expect(FAMILIES.length).toBeGreaterThan(1);
  });

  it('names a layout by its family, its Text size and its screen; nothing else is a layout', () => {
    for (const family of FAMILIES) {
      expect(layoutScript(join(LAYOUTS, 'title', `first_ride_${family}.json`))).toBe(`layouts-${family}-title`);
      expect(layoutScript(join(LAYOUTS, 'boss_bar', `bar_dread_${family}_t125.json`))).toBe(`layouts-${family}_t125-boss_bar`);
      // a moment whose own name ends as a family's does is still its file's family
      expect(layoutScript(join(LAYOUTS, 'store', `row_${FAMILIES[0]}_${family}_t150.json`))).toBe(`layouts-${family}_t150-store`);
    }
    for (const other of [join(LAYOUTS, 'MANIFEST.json'), join(LAYOUTS, 'CARRY.json'), join(ROOT, 'src', 'ui', 'layouts.ts'), join(ROOT, 'src', 'data', 'settings.json'), join(LAYOUTS, 'title', 'first_ride_tv.json'), join(LAYOUTS, 'title', 'deeper', `first_ride_${FAMILIES[0]}.json`)]) expect(layoutScript(other), other).toBeNull();
  });

  it('names a twin by its device too, with the build\'s mark or without it, and a twin never lies with the moment it is the twin of', () => {
    expect(TWIN_DEVICES.length).toBeGreaterThan(1);
    expect(TWIN_END.length).toBeGreaterThan(0);
    for (const family of FAMILIES) {
      const base = layoutScript(join(LAYOUTS, 'store', `tab_armour_${family}.json`));
      expect(base).toBe(`layouts-${family}-store`);
      // the base with the build's mark is no twin
      expect(layoutScript(join(LAYOUTS, 'store', `tab_armour${TWIN_END}_${family}.json`))).toBe(base);
      const twins = TWIN_DEVICES.map((device) => layoutScript(join(LAYOUTS, 'store', `tab_armour_${device}${TWIN_END}_${family}.json`)));
      expect(twins).toEqual(TWIN_DEVICES.map((device) => `${base}-${device}`));
      expect(new Set([base, ...twins]).size).toBe(TWIN_DEVICES.length + 1);
      for (const device of TWIN_DEVICES) {
        // the mark falls when a moment is approved: the script's name does not move with it
        expect(layoutScript(join(LAYOUTS, 'remap_keys', `capture_${device}_${family}_t125.json`))).toBe(`layouts-${family}_t125-remap_keys-${device}`);
        // a device's word anywhere but at the moment's end names no twin, nor does a moment that is the word alone
        for (const moment of [`${device}_list`, `${device}_list${TWIN_END}`, `list_${device}_open`, `list${device}`, device, `${device}${TWIN_END}`]) {
          expect(layoutScript(join(LAYOUTS, 'settings', `${moment}_${family}_t150.json`)), moment).toBe(`layouts-${family}_t150-settings`);
        }
      }
    }
  });

  it('the devices and the end are the composer\'s own words, and each device names a file of the tree', () => {
    // where the composer's file lies in the tree (it came with the twins), its two lines say the same words: `END`
    // a word, `DEVICES` a row of rows whose first word is the device (a row of words alone is read as well)
    if (existsSync(COMPOSER)) {
      const text = readFileSync(COMPOSER, 'utf8');
      const devices = /^DEVICES\s*=\s*(.*)$/m.exec(text);
      const end = /^END\s*=\s*'([^']*)'/m.exec(text);
      expect(devices, 'the composer\'s DEVICES').not.toBeNull();
      expect(end, 'the composer\'s END').not.toBeNull();
      const rows = [...devices![1]!.matchAll(/\(\s*'([^']+)'/g)].map((m) => m[1]);
      const words = [...devices![1]!.matchAll(/'([^']+)'/g)].map((m) => m[1]);
      expect(rows.length > 1 ? rows : words).toEqual([...TWIN_DEVICES]);
      expect(end![1]).toBe(TWIN_END);
    }
    const met = new Set<string>();
    for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      for (const file of readdirSync(join(LAYOUTS, screen.name)).filter((f) => f.endsWith('.json'))) {
        const name = layoutScript(join(LAYOUTS, screen.name, file))!;
        for (const device of TWIN_DEVICES) if (name.endsWith(`-${screen.name}-${device}`)) met.add(device);
      }
    }
    expect([...met].sort()).toEqual([...TWIN_DEVICES].sort());
  });

  it('every layout of the tree has a name, one name a family, size, screen and device, and the names are fewer than the files', () => {
    /** Each name with the one family, size, screen and device it stands for. */
    const names = new Map<string, string>();
    /** A file's own end, read here apart from the build's rule: its family and its Text size, and before them a device with the mark or without. */
    const END = `_(${FAMILIES.join('|')})(_t\\d+)?\\.json$`;
    const ends = new RegExp(END);
    const twin = TWIN_DEVICES.map((d) => [d, new RegExp(`._${d}(?:${TWIN_END})?${END}`)] as const);
    let files = 0;
    for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      for (const file of readdirSync(join(LAYOUTS, screen.name)).filter((f) => f.endsWith('.json'))) {
        const name = layoutScript(join(LAYOUTS, screen.name, file));
        expect(name, `${screen.name}/${file}`).not.toBeNull();
        const device = TWIN_DEVICES.find((d) => name!.endsWith(`-${screen.name}-${d}`)) ?? '';
        expect(name!.endsWith(`-${screen.name}${device === '' ? '' : `-${device}`}`), `${screen.name}/${file}: ${name}`).toBe(true);
        // a twin's file says its device where its name's moment ends, and no other file does
        const says = twin.find(([, at]) => at.test(file))?.[0] ?? '';
        expect(device, `${screen.name}/${file}: ${name}`).toBe(says);
        const cut = ends.exec(file)!;
        const stands = [cut[1], cut[2] ?? '', screen.name, says].join(' ');
        expect(names.get(name!) ?? stands, `${name} stands for two`).toBe(stands);
        names.set(name!, stands);
        files += 1;
      }
    }
    expect(files).toBeGreaterThan(names.size);
    expect(names.size).toBeGreaterThan(FAMILIES.length);
  });

  it('gives the bundler its groups under the one word the lend names', () => {
    const made = scripts();
    expect(Object.keys(made)).toEqual(['codeSplitting']);
    expect(made.codeSplitting.groups.length).toBeGreaterThan(1);
    expect(readFileSync(join(ROOT, 'vite.config.ts'), 'utf8')).toMatch(/rollupOptions: \{ output: scripts\(\) \}/);
  });
});

describe('the game\'s own build', () => {
  /** Use the system's temporary directory: shared memory may be too small for the build. */
  const BUILT = mkdtempSync(join(tmpdir(), 'dusk-knight-scripts-'));
  let files: string[] = [];
  const code = new Map<string, string>();
  /** The scripts a script's own first lines ask for (`import ... from "./x.js"` and `import "./x.js"`), by file name. */
  const asks = (file: string): string[] => [...code.get(file)!.matchAll(/\bimport\s*(?:[\w$*{},\s]+?\s*from\s*)?["']\.\/([^"']+\.js)["']/g)].map((m) => m[1]!);
  beforeAll(async () => {
    const env = { ...process.env };
    delete env.NODE_ENV;
    // `--bypass-lock`: vite refuses a build beside a build of the same project ("Found another Vite build process"), and
    // tests/page/icon.test.ts builds too; with the word this build neither looks for a lock nor leaves one (MEASURED Dec 6,
    // 12:16 PM MT: that file refused beside this one in one run of the list). Each build has an outDir of its own.
    await run(process.execPath, [join(ROOT, 'node_modules', 'vite', 'bin', 'vite.js'), 'build', '--bypass-lock', '--outDir', BUILT, '--emptyOutDir', '--logLevel', 'error'], { cwd: ROOT, env, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
    files = readdirSync(join(BUILT, 'assets')).filter((f) => f.endsWith('.js'));
    for (const file of files) code.set(file, readFileSync(join(BUILT, 'assets', file), 'utf8'));
  }, BUILD_MS);
  afterAll(() => rmSync(BUILT, { recursive: true, force: true }));

  it('1. no script is over the most a script may be', () => {
    expect(files.length).toBeGreaterThan(0);
    expect(SCRIPT_MOST).toBeGreaterThan(0);
    const over = files.map((f) => [f, statSync(join(BUILT, 'assets', f)).size] as const).filter(([, bytes]) => bytes > SCRIPT_MOST);
    // one file of the sources can be cut by no rule of the bundler: where one grows over the most, its owner cuts the source
    expect(over.map(([f, bytes]) => `${f}: ${bytes} bytes`), `scripts over ${SCRIPT_MOST} bytes`).toEqual([]);
  });

  it('2. the layouts lie one script a family, Text size, screen and device, and in no other script', () => {
    const want = new Set<string>();
    for (const screen of readdirSync(LAYOUTS, { withFileTypes: true }).filter((d) => d.isDirectory())) {
      for (const file of readdirSync(join(LAYOUTS, screen.name)).filter((f) => f.endsWith('.json'))) want.add(layoutScript(join(LAYOUTS, screen.name, file))!);
    }
    const head = new RegExp(`^layouts-(?:${FAMILIES.join('|')})(?:_t\\d+)?-`);
    const built = files.filter((f) => head.test(f));
    expect(built.map(bare).sort()).toEqual([...want].sort());
    // the twins are cut from their moments on the build itself: each device has scripts of its own
    for (const device of TWIN_DEVICES) expect(built.filter((f) => bare(f).endsWith(`-${device}`)).length, `scripts of the device ${device}`).toBeGreaterThan(0);
    // a layout's file says its own screen and shape (src/ui/layouts.ts `LayoutFile`): no other script carries such a line
    const carries = (text: string): boolean => /\bscreen_id:/.test(text) && /\btext_scale:/.test(text);
    expect(built.filter((f) => !carries(code.get(f)!)), 'layouts\' scripts that carry no layout').toEqual([]);
    expect(files.filter((f) => !head.test(f) && carries(code.get(f)!)), 'other scripts that carry a layout').toEqual([]);
  });

  it('3. the seams hold: the world asks nothing of the game, the library nothing but the library, a script of lists no script of code', () => {
    const named = (name: string): string[] => files.filter((f) => bare(f) === name || bare(f).startsWith(`${name}~`));
    const [world, game, library, data] = [named('world'), named('game'), named('library'), named('data')];
    expect(world.length).toBeGreaterThan(0);
    expect(game).toHaveLength(1);
    expect(library.length).toBeGreaterThan(0);
    expect(data.length).toBeGreaterThan(1);
    /**
     * The bundler's own two scripts that every script may ask for: its few lines of start, and the few with which
     * a line asks for a script later (the library asks for its own parts so). Neither asks for anything.
     */
    const OWN = ['rolldown-runtime', 'preload-helper'];
    const runtime = (f: string): boolean => OWN.includes(bare(f));
    for (const f of files.filter(runtime)) expect(asks(f), `${f} (the bundler's own) asks for a script`).toEqual([]);
    for (const f of world) expect(asks(f).filter((a) => game.includes(a)), `${f} (the world) asks for the game's script`).toEqual([]);
    for (const f of library) expect(asks(f).filter((a) => !library.includes(a) && !runtime(a)), `${f} asks outside the library`).toEqual([]);
    // the contract (src/sim/contract; pipeline/art/boot-list.mjs `scripts`): ONE script, whoever reads its files, and it asks
    // nothing of the game's or the world's. MEASURED without the group on the head of T54 (e962ba75): pieces.ts, which no
    // rule reads, lay inside the game's script, and the world's script asked the game's for three of its functions.
    const contract = named('contract');
    expect(contract).toHaveLength(1);
    for (const f of contract) expect(asks(f).filter((a) => game.includes(a) || world.includes(a)), `${f} (the contract) asks for the game's or the world's script`).toEqual([]);
    // the map of every layout to its script: one script, asked for by the game's, asking for none of the game's or the world's
    const map = files.filter((f) => bare(f) === 'layouts');
    expect(map).toHaveLength(1);
    expect(asks(map[0]!).filter((a) => game.includes(a) || world.includes(a)), 'the layouts\' map asks for the game\'s script or the world\'s').toEqual([]);
    for (const f of data) expect(asks(f).filter((a) => !data.includes(a) && !runtime(a)), `${f} (lists) asks for code`).toEqual([]);
  });

  it('5. the mark watches early: what the page\'s own script asks for before its first line runs is no more than one script may be', () => {
    // A script's first line runs when every script its first lines ask for has come, and theirs: until then the
    // mark is not watched and its fill stands, as it stands while one script comes. MEASURED Dec 6, 2026, 9:33 AM MT
    // (tests/page/boot-mark-check.mjs, 1,000,000 bytes a second) on a cut that laid the whole world in one script:
    // the page's script asked for 41 scripts of 6,899,272 B, and the fill stood 6.9 s at the page's share.
    const page = readFileSync(join(BUILT, 'index.html'), 'utf8');
    const entry = /<script type="module"[^>]* src="\.?\/?assets\/([^"]+\.js)"/.exec(page)?.[1];
    expect(entry, 'the page\'s own script').toBeDefined();
    const all = new Set<string>();
    const walk = (f: string): void => { if (all.has(f)) return; all.add(f); for (const a of asks(f)) walk(a); };
    walk(entry!);
    const bytes = [...all].reduce((n, f) => n + statSync(join(BUILT, 'assets', f)).size, 0);
    expect(bytes, `${all.size} scripts before the page's first line: ${[...all].join(', ')}`).toBeLessThanOrEqual(SCRIPT_MOST);
  });

  it('4. the page\'s list names every script its first lines load, each by its bytes, and none of them is a layout\'s', () => {
    const page = readFileSync(join(BUILT, 'index.html'), 'utf8');
    const word = new RegExp(` ${LIST_WORD}='([^']*)'`).exec(page)?.[1];
    expect(word, 'the built page carries the list').toBeDefined();
    const list = JSON.parse(word!.replace(/&#39;/g, "'").replace(/&amp;/g, '&')) as { first: Record<string, number> };
    const first = Object.keys(list.first).filter((n) => n.endsWith('.js'));
    expect(first.length).toBeGreaterThan(1);
    for (const name of first) {
      expect(list.first[name], name).toBe(statSync(join(BUILT, name)).size);
      expect(list.first[name], name).toBeLessThanOrEqual(SCRIPT_MOST);
      expect(layoutScript(name), name).toBeNull();
      expect(/^assets\/layouts-/.test(name) && bare(name.slice('assets/'.length)) !== 'layouts', `${name} is a layout's script`).toBe(false);
    }
    // closed under the scripts' own first lines: what a listed script asks for is listed
    for (const name of first) for (const a of asks(name.slice('assets/'.length))) expect(first, `${name} asks for ${a}`).toContain(`assets/${a}`);
  });

  it('6. what a line asks for later stays later: the library and the lists are cut by who asks for them, and the layouts\' map holds no list', () => {
    // pipeline/art/boot-list.mjs `scripts`: the library and the lists are "kept apart by which entries ask for" them (the
    // bundler's word `entriesAware`), and the layouts' map takes the one file of code it reads and not the list that file
    // reads (`includeDependenciesRecursively: false`). FOUND by the sweep of Dec 11, 2026: with any one of the three
    // words turned, the five clauses above passed. MEASURED the same day on builds of d95e0566: before its first line
    // the page's own script waits for 15 scripts of 577,186 B; with the library's word turned the whole library is ONE
    // script of 568,190 B and the wait is 723,978 B; with the lists' word turned the lists it waits for are 299,237 B
    // in place of 123,628 B (752,487 B in all), most of them read by later lines alone; with the map's word turned
    // the list lies inside the map's script, the largest script of code (753,120 B, then 770,901 B).
    const named = (name: string): string[] => files.filter((f) => bare(f) === name || bare(f).startsWith(`${name}~`));
    const [library, data] = [named('library'), named('data')];
    const page = readFileSync(join(BUILT, 'index.html'), 'utf8');
    const entry = /<script type="module"[^>]* src="\.?\/?assets\/([^"]+\.js)"/.exec(page)?.[1];
    expect(entry, 'the page\'s own script').toBeDefined();
    const all = new Set<string>();
    const walk = (f: string): void => { if (all.has(f)) return; all.add(f); for (const a of asks(f)) walk(a); };
    walk(entry!);
    // the library: more scripts than one, and some of them wait for a later line
    expect(library.length).toBeGreaterThan(1);
    expect(library.filter((f) => !all.has(f)).length, 'scripts of the library the page\'s first lines do not ask for').toBeGreaterThan(0);
    // the lists: every list of a script the first lines ask for is read by a script of the first lines
    const names = (inside: string): string[] => inside.split(',').map((n) => n.trim()).filter((n) => n !== '');
    /** What a script gives, by the names it gives them under (`export{a as b,c}`: b and c). */
    const gives = (f: string): string[] => [...code.get(f)!.matchAll(/\bexport\s*\{([^}]*)\}/g)].flatMap((m) => names(m[1]!)).map((n) => n.split(/\s+as\s+/).at(-1)!);
    /** What the scripts of the first lines read of a script, by its own names (`import{b as x}from"./f"`: b); `null` where one of them reads all of it. */
    const read = (f: string): Set<string> | null => {
      const got = new Set<string>();
      for (const by of all) {
        const text = code.get(by)!;
        if (new RegExp(`\\bimport\\s*\\*\\s*as\\s+[\\w$]+\\s*from\\s*["']\\./${f.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}["']`).test(text)) return null;
        for (const m of text.matchAll(/\bimport\s*\{([^}]*)\}\s*from\s*["']\.\/([^"']+\.js)["']/g)) if (m[2] === f) for (const n of names(m[1]!)) got.add(n.split(/\s+as\s+/)[0]!);
      }
      return got;
    };
    const early = data.filter((f) => all.has(f));
    expect(early.length, 'scripts of lists the page\'s first lines ask for').toBeGreaterThan(0);
    expect(data.length).toBeGreaterThan(early.length);
    for (const f of early) {
      const lists = gives(f);
      expect(lists.length, `${f} gives a list`).toBeGreaterThan(0);
      const by = read(f);
      if (by !== null) expect(lists.filter((n) => !by.has(n)), `${f}: lists that no script of the page's first lines reads`).toEqual([]);
    }
    // the map: the list its one file of code reads lies in a script of lists, and the map asks for it
    const map = files.filter((f) => bare(f) === 'layouts');
    expect(map).toHaveLength(1);
    expect(asks(map[0]!).filter((a) => data.includes(a)).length, 'scripts of lists the layouts\' map asks for').toBeGreaterThan(0);
  });

  it('7. the game reaches the screens but no screen reaches the game through static imports or re-exports', async () => {
    const { parseAst } = await import('rolldown/parseAst');
    const named = (name: string) => files.filter(f => bare(f) === name || bare(f).startsWith(name + '~'));
    const game = named('game'), screens = named('screens');
    expect(game).toHaveLength(1);
    expect(screens.length).toBeGreaterThan(0);
    const edges = new Map<string, string[]>();
    function reach(roots: string[]) {
      const seen = new Set(roots);
      for (const f of seen) {
        if (!edges.has(f)) {
          const next: string[] = [];
          for (const node of parseAst(code.get(f)!).body) {
            if (node.type !== 'ImportDeclaration' && node.type !== 'ExportNamedDeclaration' && node.type !== 'ExportAllDeclaration') continue;
            if (!node.source) continue;
            const path = node.source.value;
            if (!path.startsWith('./') || !code.has(path.slice(2))) throw new Error(f + ' asks for ' + path);
            next.push(path.slice(2));
          }
          edges.set(f, next);
        }
        for (const dep of edges.get(f)!) seen.add(dep);
      }
      return seen;
    }
    const forward = reach(game);
    // Strip geometry reads only its own lists. Keep it on the game side
    // of the loading mark, with no path back to the screen binders.
    const words = named('strip'), data = new Set(named('data'));
    expect(words.length, 'the strip geometry has its own script').toBeGreaterThan(0);
    const html = readFileSync(join(BUILT, 'index.html'), 'utf8');
    const word = new RegExp(` ${LIST_WORD}='([^']*)'`).exec(html)?.[1];
    expect(word, 'the built page carries the list').toBeDefined();
    const list = JSON.parse(word!.replace(/&#39;/g, "'").replace(/&amp;/g, '&')) as { first: Record<string, number> };
    const entry = /<script type="module"[^>]* src="\.?\/?assets\/([^"]+\.js)"/.exec(html)?.[1];
    expect(entry, 'the page entry').toBeDefined();
    const early = reach([entry!]), fromScreens = reach(screens.filter(f => forward.has(f)));
    for (const file of words) {
      expect(list.first[`assets/${file}`], file + ' is counted by its bytes').toBe(statSync(join(BUILT, 'assets', file)).size);
      expect(forward.has(file) && fromScreens.has(file), file + ' is read by the game through the screens').toBe(true);
      expect(early.has(file), file + ' delays the mark').toBe(false);
      const needed = [...reach([file])].filter(dep => dep !== file);
      expect(needed.some(dep => data.has(dep)), file + ' reads its lists').toBe(true);
      expect(needed.filter(dep => !data.has(dep) && !['rolldown-runtime', 'preload-helper'].includes(bare(dep))),
        file + ' asks for code outside the bundler runtime').toEqual([]);
    }
    expect(screens.some(f => forward.has(f))).toBe(true);
    expect(reach(screens).has(game[0]!)).toBe(false);
  });
});
