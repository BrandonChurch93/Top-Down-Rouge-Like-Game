// The built page opened for a head that moves a read of the page (tools/page-opens.mjs).
//
// The case (Dec 10, 2026, the giants' painter's report, work/reports/giants_painter.md): "WHY I HANDED IT IN
// GREEN: my measured run of 7:34 AM MT built no page." The lead's row (mail tb174, Dec 10, 2026, 9:50 AM MT):
// "a build with the built page opened for every head that changes an import".
// Nothing is built and no browser is started here: the step's own reading of a head, its three addresses and
// its lines are held; the build and the pages are measured by the step itself.
import { spawnSync } from 'node:child_process';
import { describe, expect, it, vi } from 'vitest';
import { PAGE_OPENS, isOfThePage, movedOf, readOf, verdictOf, waysOf, wordsOf } from '../../tools/page-opens.mjs';
import { SEAM } from '../../tools/playproof.mjs';
import { windowsAsked } from '../../tools/lib/game-page.mjs';
import { at, readJson } from '../../tools/lib.mjs';
import { parseAddress, parseGameAsk } from '../../src/app/mode';

/** The time limit of every test of this file, in milliseconds: none reads a pack or rides the loop; two start the step to its refusal. */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS });

const DOOR = 'src/world/index.ts';
const BIG_FIRST = "import { installBig } from './bodies/big/index';\nimport { installBodies } from './bodies/index';\nexport const install = () => [installBig, installBodies];\n";
const LIST_FIRST = "import { installBodies } from './bodies/index';\nimport { installBig } from './bodies/big/index';\nexport const install = () => [installBig, installBodies];\n";

describe('the step among the scripts of the package (row O2895)', () => {
  it('is named once, by the step\'s own name, and runs the tool with no word of its own', () => {
    const scripts = readJson('package.json').scripts as Record<string, string>;
    expect(Object.entries(scripts).filter(([, runs]) => runs.includes('tools/page-opens.mjs'))).toEqual([[PAGE_OPENS.script, PAGE_OPENS.command]]);
  });
});

describe('the words of the step', () => {
  it('takes the landed main once, and the one word that builds whatever moved', () => {
    expect(wordsOf(['abc123'])).toEqual({ main: 'abc123', always: false, fault: null });
    expect(wordsOf(['origin/main', PAGE_OPENS.always])).toEqual({ main: 'origin/main', always: true, fault: null });
    expect(wordsOf([]).fault).toMatch(/name the landed main/);
    expect(wordsOf(['a', 'b']).fault).toMatch(/name the landed main/);
    expect(wordsOf(['a', '--ride']).fault).toMatch(/not --ride/);
    expect(wordsOf([]).main).toBeNull();
  });

  it('refuses, builds nothing and ends with 1 where no main is named or a word is not its own', () => {
    for (const words of [[], ['HEAD', '--open']]) {
      const r = spawnSync(process.execPath, [at('tools', 'page-opens.mjs'), ...words], { cwd: at('.'), encoding: 'utf8', env: Object.fromEntries(Object.entries(process.env).filter(([key]) => !key.startsWith('VITEST'))) });
      expect(r.status).toBe(1);
      const lines = r.stdout.split('\n').filter((l) => l !== '');
      expect(lines).toHaveLength(1);
      expect(lines[0]).toMatch(/^page-opens: REFUSED: .*: nothing built$/);
    }
  });
});

describe('which files of a head move a read of the page', () => {
  it('reads the code under src/ and the two files counted whole, and no test, tool, picture or word of the plan', () => {
    expect(['src/app/main.ts', 'src/core/config.mjs', DOOR, ...PAGE_OPENS.whole].filter((p) => !isOfThePage(p))).toEqual([]);
    expect(['tests/app/tap.test.ts', 'tools/build.mjs', 'src/ui/layouts/hud/hud_wave_1.json', 'src/world/PACK.md', 'src/types.d.ts', 'game-plan/STORES.md', 'public/assets/items/pack.json'].filter(isOfThePage)).toEqual([]);
  });

  it('reads the changed code the head\'s page reads and the files counted whole, leaves out a script the page never reads, and reads all where the page was not walked', () => {
    const changed = ['game-plan/STORES.md', 'index.html', 'src/app/game.ts', 'src/world/effects/dev/still.mjs', DOOR, 'tests/app/tap.test.ts'];
    expect(readOf(changed, ['src/app/main.ts', 'src/app/game.ts', DOOR])).toEqual({ read: ['index.html', 'src/app/game.ts', DOOR], left: ['src/world/effects/dev/still.mjs'] });
    expect(readOf(changed, null)).toEqual({ read: ['index.html', 'src/app/game.ts', 'src/world/effects/dev/still.mjs', DOOR], left: [] });
    expect(readOf(changed, [])).toEqual({ read: ['index.html'], left: ['src/app/game.ts', 'src/world/effects/dev/still.mjs', DOOR] });
  });

  it('names the giants\' door: the same two reads in another order move the page', () => {
    expect(movedOf([{ path: DOOR, before: LIST_FIRST, after: BIG_FIRST }])).toEqual([{ path: DOOR, why: 'the same reads in another order' }]);
  });

  it('names a read that is new and one that is gone, with the read', () => {
    const before = "import { a } from './a';\nexport const here = a;\n";
    const after = "import { b } from './b';\nexport const here = b;\n";
    expect(movedOf([{ path: 'src/x.ts', before, after }])).toEqual([{ path: 'src/x.ts', why: '1 read new (read ./b), 1 read gone (read ./a)' }]);
    expect(movedOf([{ path: 'src/x.ts', before: 'export const here = 1;\n', after: "export const all = import.meta.glob('./big/index.ts', { eager: true });\n" }]))
      .toEqual([{ path: 'src/x.ts', why: '1 read new (eager list ./big/index.ts)' }]);
    expect(movedOf([{ path: 'src/x.ts', before: 'export const here = 1;\n', after: "export const later = () => import('./game');\n" }]))
      .toEqual([{ path: 'src/x.ts', why: '1 read new (later ./game)' }]);
  });

  it('names a file that is new or gone by its reads, and none that reads nothing', () => {
    expect(movedOf([{ path: 'src/new.ts', before: null, after: BIG_FIRST }]).map((m) => m.path)).toEqual(['src/new.ts']);
    expect(movedOf([{ path: 'src/gone.ts', before: BIG_FIRST, after: null }]).map((m) => m.why)).toEqual(['2 reads gone (read ./bodies/big/index; read ./bodies/index)']);
    expect(movedOf([{ path: 'src/new.ts', before: null, after: 'export const here = 1;\n' }])).toEqual([]);
  });

  it('names no file whose reads stand as they stood: a changed line of code, a comment, a read of types alone, the names a read takes', () => {
    const before = "import { a } from './a';\nexport const here = a;\n";
    expect(movedOf([
      { path: 'src/code.ts', before, after: "import { a } from './a';\nexport const here = [a, a];\n" },
      { path: 'src/comment.ts', before, after: `// import { b } from './b';\n${before}` },
      { path: 'src/types.ts', before, after: `import type { B } from './b';\n${before}export type C = B;\n` },
      { path: 'src/names.ts', before, after: "import { a, a2 } from './a';\nexport const here = [a, a2];\n" },
    ])).toEqual([]);
  });

  it('counts as moved what it could not read: a text this clone does not hold, a file that is no code', () => {
    const text = "import { a } from './a';\nexport const here = a;\n";
    expect(movedOf([{ path: 'src/x.ts', before: undefined, after: text }])).toEqual([{ path: 'src/x.ts', why: 'its text at main was NOT READ: counted as moved' }]);
    expect(movedOf([{ path: 'src/x.ts', before: text, after: undefined }])).toEqual([{ path: 'src/x.ts', why: 'its text in the head was NOT READ: counted as moved' }]);
    const broken = movedOf([{ path: 'src/x.ts', before: text, after: 'import { from ;' }]);
    expect(broken).toHaveLength(1);
    expect(broken[0].why).toMatch(/^not read as code \(src\/x\.ts was not read as code: .*\): counted as moved$/);
  });

  it('counts the page\'s own file and the build\'s whole, and leaves out every file that is not the page\'s', () => {
    expect(movedOf(PAGE_OPENS.whole.map((path) => ({ path, before: 'a', after: 'a' }))).map((m) => m.path)).toEqual(PAGE_OPENS.whole);
    expect(movedOf([{ path: 'tests/app/tap.test.ts', before: LIST_FIRST, after: BIG_FIRST }, { path: 'tools/build.mjs', before: LIST_FIRST, after: BIG_FIRST }])).toEqual([]);
  });
});

describe('the three ways the built page is opened', () => {
  const modes: string[] = readJson('config/showcase.json').modes;
  const window: string = windowsAsked()[0].name;
  const ways = waysOf(window, SEAM.url);
  const asked = (address: string) => { const a = parseAddress(address, modes); return { ...a, ...parseGameAsk(address, a.mode) }; };

  it('are a player\'s page, the capture page of the game and the capture page alone, as the page itself reads their addresses', () => {
    expect(ways.map((w) => w.name)).toEqual(['a player\'s page', 'the capture page of the game', 'the capture page alone']);
    expect(ways[0].address).toBe('');
    expect(asked(ways[0].address)).toMatchObject({ mode: 'live', game: true, drive: 'clock', window: null });
    expect(ways[1].address).toBe(SEAM.url(window));
    expect(asked(ways[1].address)).toMatchObject({ mode: 'capture', game: true, drive: 'driven', window });
    expect(asked(ways[2].address)).toMatchObject({ mode: 'capture', game: false, window });
  });
});

describe('what the opened pages say', () => {
  const ways = waysOf('a_window', (w: string) => `?game=${w}`);
  const good = ways.map((w, i) => ({ ...w, ms: 100 + i, notReady: null, faults: [], outside: [] }));

  it('passes where every page is ready with no fault and no request that left the machine, a line a page', () => {
    const v = verdictOf(good);
    expect(v.ok).toBe(true);
    expect(v.lines).toEqual([
      'PASS  a player\'s page (no word in its address): ready in 100 ms, no fault of the page, no request that left this machine',
      'PASS  the capture page of the game (?game=a_window): ready in 101 ms, no fault of the page, no request that left this machine',
      'PASS  the capture page alone (?mode=capture&window=a_window): ready in 102 ms, no fault of the page, no request that left this machine',
    ]);
    expect(v.last).toBe('PASS: the built page opens 3 ways');
  });

  it('fails with the page\'s own words where a page is not ready, as the giants\' two pages were', () => {
    const words = 'Cannot read properties of undefined (reading \'BODIES\')';
    const v = verdictOf([{ ...good[0], notReady: 'page.evaluate: TypeError: Cannot read properties of undefined (reading \'ready\')', faults: [words] }, { ...good[1], notReady: words, faults: [words] }, good[2]]);
    expect(v.ok).toBe(false);
    expect(v.lines[0]).toBe(`FAIL  a player's page (no word in its address): NOT READY (page.evaluate: TypeError: Cannot read properties of undefined (reading 'ready')); 1 fault of the page (${words})`);
    expect(v.lines[1]).toBe(`FAIL  the capture page of the game (?game=a_window): NOT READY (${words}); 1 fault of the page (${words})`);
    expect(v.lines[2]).toMatch(/^PASS {2}the capture page alone/);
    expect(v.last).toBe('FAIL: the built page does not open as a player\'s page, the capture page of the game');
  });

  it('fails where a ready page said a fault or asked for a thing outside this machine, and where no page was opened', () => {
    expect(verdictOf([{ ...good[0], faults: ['a word of the console'] }]).ok).toBe(false);
    const out = verdictOf([{ ...good[0], outside: ['https://elsewhere.example/a.js'] }]);
    expect(out.ok).toBe(false);
    expect(out.lines[0]).toBe('FAIL  a player\'s page (no word in its address): 1 request that left this machine, refused (https://elsewhere.example/a.js)');
    expect(verdictOf([])).toEqual({ ok: false, lines: [], last: 'FAIL: no page was opened' });
  });
});
