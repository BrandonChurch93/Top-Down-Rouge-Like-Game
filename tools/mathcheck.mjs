// npm run mathcheck: the proof that the rules' own mathematics (src/core/math.ts) gives the same bits in
// Node and in the machine's own headless Chromium.
//
// The module, the seeded generator (src/core/rng.ts) and the argument lists (tests/core/math-args.ts) are
// bundled into one file under out/work/mathcheck/ (rolldown, which is in node_modules through Vite), plain
// and minified as the built site is. The SAME file is then run in Node and in the page, on 200,000 seeded
// arguments a function, and the bits of every result are compared, engine against engine:
//   - the module's own functions: any difference is a fault (exit code 1);
//   - the engine's Math on the same arguments: for the record only (this is why the module exists);
//   - the minified bundle in both engines against the plain one in Node: a minifier must not move a bit;
//   - the frozen list of tests/core/math-bits.json, made in Node, against the page's results.
// Output: one line a function, and out/work/mathcheck/mathcheck.json with a record.
//
//   npm run mathcheck                 every check
//   npm run mathcheck -- --count N    N arguments a function (the default is the test's 200,000)
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { build } from 'rolldown';
import { launch, record } from './browser.mjs';
import { args, at, mt, readJson, writeJson } from './lib.mjs';

const OUT = 'out/work/mathcheck';
const sha = (text) => createHash('sha256').update(text).digest('hex');

async function bundle(minify) {
  const file = at(OUT, minify ? 'math.min.js' : 'math.js');
  await build({
    input: at('tests/core/math-args.ts'),
    logLevel: 'silent',
    output: { file, format: 'iife', name: 'MathCheck', minify },
  });
  return readFileSync(file, 'utf8');
}

/** The count of results (sixteen hex digits each) in which two lists differ, and the first place. */
function differ(a, b) {
  let n = a.length === b.length ? 0 : Infinity;
  let first = -1;
  for (let i = 0; i < a.length && i < b.length; i += 16) {
    if (a.slice(i, i + 16) !== b.slice(i, i + 16)) { n++; if (first < 0) first = i / 16; }
  }
  return { n, first };
}

async function main() {
  const a = args();
  mkdirSync(at(OUT), { recursive: true });
  const plain = await bundle(false);
  const small = await bundle(true);
  // Node runs the bundles as the page does: as a classic script whose last value is the module.
  const inNode = (code) => (0, eval)(`${code}\n;MathCheck`);
  const nodePlain = inNode(plain);
  const nodeSmall = inNode(small);
  const count = a.count ? Number(a.count) : nodePlain.COUNT;
  const names = nodePlain.names();

  const { browser, found, version } = await launch();
  const lines = [];
  const rows = [];
  let faults = 0;
  try {
    const open = async (code) => {
      const page = await (await browser.newContext()).newPage();
      await page.addScriptTag({ content: code });
      return page;
    };
    const pagePlain = await open(plain);
    const pageSmall = await open(small);
    const inPage = (page, name) => page.evaluate(([n, c]) => MathCheck.run(n, `mathcheck/${n}`, c), [name, count]);
    for (const name of names) {
      const node = nodePlain.run(name, `mathcheck/${name}`, count);
      const nodeMin = nodeSmall.run(name, `mathcheck/${name}`, count);
      const page = await inPage(pagePlain, name);
      const pageMin = await inPage(pageSmall, name);
      const mine = differ(node.mine, page.mine);
      const math = differ(node.math, page.math);
      const minNode = differ(node.mine, nodeMin.mine);
      const minPage = differ(node.mine, pageMin.mine);
      const bad = mine.n + minNode.n + minPage.n;
      if (bad) faults++;
      rows.push({
        function: name, arguments: count,
        ownDifferNodeChromium: mine.n, ownFirstAt: mine.first,
        mathDifferNodeChromium: math.n, mathFirstAt: math.first,
        ownMinifiedDifferInNode: minNode.n, ownMinifiedDifferInChromium: minPage.n,
        sha256: { ownNode: sha(node.mine), ownChromium: sha(page.mine), ownMinifiedNode: sha(nodeMin.mine), ownMinifiedChromium: sha(pageMin.mine), mathNode: sha(node.math), mathChromium: sha(page.math) },
      });
      lines.push(`${name.padEnd(9)} core/math: ${mine.n} of ${count} differ between Node and Chromium${mine.n ? ` (first at argument ${mine.first})` : ''}; minified: ${minNode.n} in Node, ${minPage.n} in Chromium; the engines' own Math: ${math.n} of ${count} differ${bad ? '   FAULT' : ''}`);
      console.log(lines.at(-1));
    }
    // The frozen bits, made in Node by the test, against the page.
    const frozen = readJson('tests/core/math-bits.json');
    const pageBits = await pagePlain.evaluate(() => MathCheck.bitsNow());
    const nodeBits = nodePlain.bitsNow();
    let frozenBad = 0;
    for (const name of Object.keys(frozen.bits)) {
      frozenBad += differ(frozen.bits[name], pageBits[name] ?? '').n + differ(frozen.bits[name], nodeBits[name] ?? '').n;
    }
    if (frozenBad) faults++;
    lines.push(`frozen    tests/core/math-bits.json (${Object.keys(frozen.bits).length} functions, ${frozen.count} arguments each): ${frozenBad} results differ in Node or in Chromium${frozenBad ? '   FAULT' : ''}`);
    console.log(lines.at(-1));
    const verdict = faults ? `mathcheck: FAULT, ${faults} line(s) differ` : `mathcheck: core/math gives the same bits in Node ${process.version} and Chromium ${version} on ${names.length} lists of ${count} arguments`;
    console.log(verdict);
    writeJson(`${OUT}/mathcheck.json`, {
      ...record({ browser: { version, path: found.path, from: found.from } }),
      at: mt(),
      seed: nodePlain.SEED,
      count,
      bundles: { plain: sha(plain), minified: sha(small) },
      ok: faults === 0,
      rows,
      frozenBitsDiffer: frozenBad,
      lines: [...lines, verdict],
    });
  } finally {
    await browser.close();
  }
  process.exit(faults ? 1 : 0);
}

main().catch((e) => { console.error(e); process.exit(1); });
