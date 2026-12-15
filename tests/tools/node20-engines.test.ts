// ROW O3294: THE RUNNER ASKS A NEWER NODE THAN THE BUILD RUNS, AND THE GAP IS HELD HERE (the keeper's row of
// Dec 11, 2026, 11:39 PM MT, by the lead's pm298 (a): "vitest 5.1.2 asks in its engines line node 22.12.0 or a
// later 22, 24, or 26 and later ... while node on his seat is v20.20.2 and main's package.json asks node
// 20.19.0 or newer; which gives way is yours to propose").
// THE TOOLS' BUILDER'S PICK, proposed to the lead: neither moves inside a phase. The runner's line is knowingly
// not met; what it costs is named and held: tools/node20.mjs gives the functions the runner calls that this
// Node lacks, and this file reads the runner's own files and goes red where the runner calls, with no guard of
// its own, a thing this Node lacks and tools/node20.mjs does not give. So a newer runner that leans further on
// a newer Node is seen at the install and not in the middle of a red run that hides its own cause (as
// Map.groupBy did: tools/node20.mjs, its head).
// HOW: a list of the things that came to JavaScript and to Node after Node 20, each with the form of its call.
// The running Node is asked for each, bare and after tools/node20.mjs, in a Node of its own (the worker that
// runs this file is not asked: a test could have changed it). The files of the runner (vitest and the
// packages of @vitest) are read for each call. A call counts as guarded where its file asks first whether the
// thing is there (`typeof X === "function"`, `!module.X`). A call with no guard that was read by hand stands
// in READ below with its reason and with what holds the reason.
// WHAT IT CANNOT HOLD: a thing that is not on the list; a call written in another form than the list's; a
// guard that stands in the file and not on the road to the call; and the workers: tools/node20.mjs is loaded
// where vite.config.ts is, in the runner's main process, not in the workers that run the test files (the
// calls found today are all in the main process's file).
// No number of the game is typed: the versions are read from the two package.json files and from the Node
// that runs.
import { execFileSync } from 'node:child_process';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

/**
 * The time limit of every test of this file, in milliseconds, of its own (the lead's rule (1) of Dec 4, 2026:
 * at least 60,000 for a test that reads carried files; none of this file rides the real loop).
 */
const FILE_LIMIT_MS = 60 * 1000;
vi.setConfig({ testTimeout: FILE_LIMIT_MS, hookTimeout: FILE_LIMIT_MS });

const ROOT = join(import.meta.dirname, '..', '..');
const SHIM = 'tools/node20.mjs';
const NONE = 0;

interface Thing {
  /** The thing, as a reader names it. */
  name: string;
  /** The form of its call in a file of the runner. */
  call: RegExp;
  /** The words of JavaScript that say, in a Node, whether it is there. */
  there: string;
  /** The form of a guard of it in a file of the runner. */
  guard: RegExp;
}

/** `typeof <anything>.name === "function"`, or `!<anything>.name` before a use: the two guards the runner writes. */
const guardOf = (name: string): RegExp => new RegExp(`typeof [\\w$.]*\\b${name} === ["']function["']|![\\w$]+\\.${name}\\b`);
const fn = (owner: string, name: string): Thing => ({ name: `${owner}.${name}`, call: new RegExp(`\\b${owner}\\.${name}\\(`), there: `typeof ${owner}.${name} === 'function'`, guard: guardOf(name) });
const ofModule = (name: string): Thing => ({ name: `module.${name}`, call: new RegExp(`\\.${name}\\(`), there: `typeof (await import('node:module')).${name} === 'function'`, guard: guardOf(name) });

/** The things that came after Node 20, by the Node that brought each (said beside it, for the reader alone). */
const THINGS: Thing[] = [
  fn('Map', 'groupBy'), // Node 21
  fn('Object', 'groupBy'), // Node 21
  fn('Promise', 'withResolvers'), // Node 22
  fn('Array', 'fromAsync'), // Node 22
  fn('Iterator', 'from'), // Node 22
  fn('JSON', 'rawJSON'), // Node 22
  fn('Promise', 'try'), // Node 24
  fn('RegExp', 'escape'), // Node 24
  fn('Error', 'isError'), // Node 24
  fn('Uint8Array', 'fromBase64'), // Node 25
  ofModule('registerHooks'), // Node 22.15
  ofModule('enableCompileCache'), // Node 22.1
  ofModule('findPackageJSON'), // Node 22.14
  ofModule('stripTypeScriptTypes'), // Node 22.13
  { name: 'util.getCallSites', call: /\bgetCallSites\(/, there: "typeof (await import('node:util')).getCallSites === 'function'", guard: guardOf('getCallSites') }, // Node 22.9
  { name: 'fs.globSync', call: /\bfs\.globSync\(/, there: "typeof (await import('node:fs')).globSync === 'function'", guard: guardOf('globSync') }, // Node 22
];

/**
 * A call the runner writes with no guard in its file, read by hand: which thing, a mark of the file that holds
 * it (the files' names carry a hash that moves with every release), why this build does not reach it, and
 * what of that this file can hold. A line here that meets no call any more is red: nothing is excused twice.
 */
interface Read {
  thing: string;
  mark: RegExp;
  why: string;
  holds: () => boolean;
}
const READ: Read[] = [
  {
    thing: 'module.stripTypeScriptTypes',
    mark: /function setupNodeLoaderHooks\(/,
    why: 'the load hook of the runner\'s own-loader road, entered only where a config sets experimental.viteModuleRunner to false (the runner\'s setupBaseEnvironment), and there only for a source Node itself calls typescript, which Node 20 never does',
    holds: () => !readFileSync(join(ROOT, 'vite.config.ts'), 'utf8').includes('viteModuleRunner'),
  },
];

/** Asks a Node of its own which of the things are there: bare, and after the build's file of Node 20. */
function asked(): { version: string; bare: boolean[]; given: boolean[] } {
  // Each is asked inside a try: a Node that lacks the owner itself (Iterator, on Node 20) throws at the asking.
  const words = `const each = [${THINGS.map((thing) => `async () => (${thing.there})`).join(', ')}];
const ask = () => Promise.all(each.map((one) => one().catch(() => false)));
const bare = await ask();
await import(${JSON.stringify(join(ROOT, SHIM))});
console.log(JSON.stringify({ version: process.version, bare, given: await ask() }));`;
  return JSON.parse(execFileSync(process.execPath, ['--input-type=module', '-e', words], { cwd: ROOT, encoding: 'utf8' })) as { version: string; bare: boolean[]; given: boolean[] };
}

/** Every file of code of the runner's packages, from node_modules: its place and its text. */
function runnerFiles(): { file: string; text: string }[] {
  const top = join(ROOT, 'node_modules');
  const packs = ['vitest', ...readdirSync(join(top, '@vitest')).map((name) => `@vitest/${name}`)];
  const out: { file: string; text: string }[] = [];
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const path = join(dir, name);
      if (statSync(path).isDirectory()) {
        if (name !== 'node_modules') walk(path);
      } else if (/\.(mjs|cjs|js)$/.test(name)) out.push({ file: path.slice(top.length + 1).split('\\').join('/'), text: readFileSync(path, 'utf8') });
    }
  };
  for (const pack of packs) walk(join(top, pack));
  return out;
}

const versionOf = (path: string): { version: string; engines?: { node?: string } } => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as { version: string; engines?: { node?: string } };

describe('row O3294: the runner asks a newer Node than the build runs; what that costs is given by tools/node20.mjs or guarded by the runner', () => {
  const node = asked();
  const files = runnerFiles();

  it('reads the runner\'s files: there are some, and the two calls tools/node20.mjs was written for are among them', () => {
    expect(files.length).toBeGreaterThan(NONE);
    for (const name of ['Map.groupBy', 'Object.groupBy']) {
      const thing = THINGS.find((one) => one.name === name)!;
      expect(files.some((one) => thing.call.test(one.text)), name).toBe(true);
    }
  });

  it('every thing the runner calls that this Node lacks is given by tools/node20.mjs, or the runner asks first whether it is there', () => {
    const open: string[] = [];
    const met = new Set<Read>();
    THINGS.forEach((thing, i) => {
      // A Node that has the thing leaves nothing open; the lines of READ are met all the same, so the list
      // of hand-read calls is held on every Node and not on Node 20 alone.
      const there = node.bare[i] || node.given[i];
      for (const one of files) {
        if (!thing.call.test(one.text) || thing.guard.test(one.text)) continue;
        const read = READ.find((line) => line.thing === thing.name && line.mark.test(one.text));
        if (read) met.add(read);
        if (!there && !read?.holds()) open.push(`${thing.name} in ${one.file}${read ? ` (read by hand, and what held it is gone: ${read.why})` : ''}`);
      }
    });
    expect(open, `Node ${node.version} lacks these, the runner (vitest ${versionOf('node_modules/vitest/package.json').version}) calls them with no guard, and ${SHIM} does not give them`).toEqual([]);
    expect(READ.filter((line) => !met.has(line)).map((line) => line.thing), 'a call read by hand that the runner no longer writes: take its line out of READ').toEqual([]);
  });

  it('tools/node20.mjs changes nothing a Node has: a function that stands before it is the same function after it, and nothing asked is lost', () => {
    // On the Node that runs, nothing of the list that was there bare is gone after the file.
    node.bare.forEach((there, i) => {
      if (there) expect(node.given[i], THINGS[i]!.name).toBe(true);
    });
    // And on a Node that has the three (played here by setting a marked function of our own where one is
    // missing, so the test asks the same on Node 20 as on a later one), the file leaves each as it found it.
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', `
      const places = [[Map, 'groupBy'], [Object, 'groupBy'], [Promise, 'withResolvers']];
      for (const [owner, name] of places) if (typeof owner[name] !== 'function') owner[name] = function marked() {};
      const before = places.map(([owner, name]) => owner[name]);
      await import(${JSON.stringify(join(ROOT, SHIM))});
      console.log(JSON.stringify(places.map(([owner, name], i) => owner[name] === before[i])));`], { cwd: ROOT, encoding: 'utf8' });
    expect(JSON.parse(out)).toEqual([true, true, true]);
  });

  it('what tools/node20.mjs gives does what the language says: groups by a key, and hands a promise with its two ends', async () => {
    const out = execFileSync(process.execPath, ['--input-type=module', '-e', `
      for (const [owner, name] of [[Map, 'groupBy'], [Object, 'groupBy'], [Promise, 'withResolvers']]) delete owner[name];
      await import(${JSON.stringify(join(ROOT, SHIM))});
      const odd = (n) => (n % 2 ? 'odd' : 'even');
      const kept = Promise.withResolvers();
      kept.resolve('kept');
      const broken = Promise.withResolvers();
      broken.reject(new Error('broken'));
      class Mine extends Promise {}
      console.log(JSON.stringify({
        map: [...Map.groupBy([1, 2, 3], odd)],
        object: Object.groupBy([1, 2, 3], odd),
        bare: Object.getPrototypeOf(Object.groupBy([], odd)) === null,
        kept: await kept.promise,
        broken: await broken.promise.catch((e) => e.message),
        mine: Promise.withResolvers.call(Mine).promise instanceof Mine,
        ends: Object.keys(Promise.withResolvers()).sort(),
      }));`], { cwd: ROOT, encoding: 'utf8' });
    expect(JSON.parse(out)).toEqual({
      map: [['odd', [1, 3]], ['even', [2]]],
      object: { odd: [1, 3], even: [2] },
      bare: true,
      kept: 'kept',
      broken: 'broken',
      mine: true,
      ends: ['promise', 'reject', 'resolve'],
    });
  });

  it('says the gap as it stands: the build\'s own line of Node holds the Node that runs, and vite.config.ts loads tools/node20.mjs', () => {
    // The line of package.json is the build's own, and the Node that runs meets it: read, not typed.
    const [major, minor, patch] = node.version.replace(/^v/, '').split('.').map(Number) as [number, number, number];
    const floor = /^>=(\d+)\.(\d+)\.(\d+)$/.exec(versionOf('package.json').engines?.node ?? '');
    expect(floor, 'package.json names its Node as ">=a.b.c"').not.toBeNull();
    const [a, b, c] = floor!.slice(1).map(Number) as [number, number, number];
    expect(major > a || (major === a && (minor > b || (minor === b && patch >= c))), `Node ${node.version} against package.json's ${floor![NONE]}`).toBe(true);
    // The runner names a line of its own: while it does, the file of Node 20 is loaded where the runner starts.
    expect(versionOf('node_modules/vitest/package.json').engines?.node, 'the runner names the Node it asks').toBeTruthy();
    expect(readFileSync(join(ROOT, 'vite.config.ts'), 'utf8')).toContain(`import './${SHIM}';`);
  });
});
