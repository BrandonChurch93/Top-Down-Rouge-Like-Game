// A reporter of the runner of the tests, beside its own two (the print and the report by name): it writes
// the tests that FAILED AS MARKED, `it.fails` tests whose body failed as its mark says, to a list of its own
// beside the report by name.
//
// The case (Dec 10, 2026, 4:49 PM MT, the bodies builder's ride of tests/world/bodies by the step after a
// push): the step said "2285 passed" where the runner's own print said "2284 passed | 1 expected fail". The
// report by name (`--reporter=json`) gives such a test the state `passed` and no other word, so a tool that
// counts from that report alone cannot tell it from a test that passed. The lead's yes by mail of 4:58 PM
// MT: "the verdicts line names the expected fails apart from the passed".
//
// PICK (the lead's mail above names what the line says, not how the tool learns it; kit/07-QUALITY-BAR.md
// names no reporter): a reporter of the tools' own, named on the runner's line after its two, that reads the
// runner's own word of each test (its mark and its end) and writes the list beside the report. The other
// reading is to take the count from the print ("N expected fail", as tools/lib/gate-host.mjs `printCounts`
// does for the gate), which gives a count and no name and needs the print caught. Easy to undo: drop the
// reporter from `commandOf` of tools/pre-push.mjs; with no list the tools say the tests failed as marked were
// not read apart, and count as before.
//
// It writes nothing where the run names no report by name (`--outputFile.json=`), and nothing to the print.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

/** How the list's file ends, after the whole path of the report by name. */
export const AS_MARKED_ENDING = '.as-marked.json';

/** The list's path beside a report by name. @param {string} reportPath */
export const asMarkedPathOf = (reportPath) => `${reportPath}${AS_MARKED_ENDING}`;

/**
 * The tests of a run that failed as marked, in the run's order: each with its file as the runner names it
 * (the whole path) and its titles from the outermost describe to its own, as the report by name says them.
 * @param {Iterable<{ moduleId: string, children: { allTests(): Iterable<any> } }>} testModules
 * @returns {{ file: string, titles: string[] }[]}
 */
export function asMarkedIn(testModules) {
  const out = [];
  for (const module of testModules) {
    for (const test of module.children.allTests()) {
      if (test.options?.fails !== true || test.result().state !== 'passed') continue;
      const titles = [String(test.name)];
      for (let above = test.parent; above && above.type === 'suite'; above = above.parent) titles.unshift(String(above.name));
      out.push({ file: String(module.moduleId), titles });
    }
  }
  return out;
}

export default class AsMarkedReporter {
  /** @type {string | null} */
  path = null;

  /** @param {{ config: { root: string, outputFile?: string | Record<string, string> } }} vitest */
  onInit(vitest) {
    const named = vitest.config.outputFile;
    const report = typeof named === 'string' ? named : named?.json;
    this.path = typeof report === 'string' && report !== '' ? asMarkedPathOf(resolve(vitest.config.root, report)) : null;
  }

  /** @param {Parameters<typeof asMarkedIn>[0]} testModules */
  onTestRunEnd(testModules) {
    if (this.path === null) return;
    mkdirSync(dirname(this.path), { recursive: true });
    writeFileSync(this.path, `${JSON.stringify({ asMarked: asMarkedIn(testModules) }, null, 2)}\n`);
  }
}
