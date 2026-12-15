// THE STILLS TOOL LAYS --hiderider BEFORE THE FIRST STILL OF A JOB, AND THAT STILL'S FACTS SAY SO (the keeper's row O3506, Dec 12, 2026;
// src/world/effects/dev/still.mjs). WHY: `--hiderider` is a measure's word: the knight's own picture is painted by nothing, so that a
// set of stills with it and a set without tell HIS OWN DRAWN PIXELS apart. The tool laid the word inside its loop of the later stills
// (`--more`, `--stepson`) alone: the FIRST still of a job, the one at `--tick`, was drawn WITH the knight though the word was asked, and
// its facts did not name the word. Found on Dec 12, 2026 on the sheet of the row O3435 (assets-src/fx-rings/RECIPE.md, "THE TOOL'S FIRST
// STILL": "the first still of the hidden set is the muted still pixel for pixel"): a tick of a measure lost to it.
//
// WHAT THIS FILE PROVES AND WHAT NOT: the tool starts a browser and no test of the quick list may; so the clauses read THE TOOL'S OWN
// TEXT: where the word is laid and where the first still is drawn. They do NOT prove a drawn still: that is a ride of the tool, said in
// the record of the row. A clause that finds its landmark no more, or more than once, fails: the text moved and the file is read anew.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const TOOL = 'src/world/effects/dev/still.mjs';
const text = readFileSync(TOOL, 'utf8');

// The landmarks of the tool's text, each word for word as it stands there.
/** The word laid: the page's knight painted by nothing (dev.ts, riderHidden). */
const LAID = 'if (a.hiderider) await w.page.evaluate(() => window.effectsDev.riderHidden());';
/** The first still of a job: the file of the still at `--tick`, painted and as stand-ins. */
const FIRST_STILL = 'const file = `${OUT}/level-${name}-t${tick}-${mode}';
/** The loop of the later stills (`--more`, `--stepson`). */
const LATER_STILLS = 'for (const t of more) {';
/** What a still's facts hold where the word was laid (a sheet's script reads it: assets-src/fx-rings/heal_points_sheet.py). */
const SAID = 'riderHidden: true';

/** Where a landmark stands; it stands once, or the clause fails. */
function once(mark: string): number {
  const at = text.indexOf(mark);
  expect(at, `the tool's text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
  expect(text.indexOf(mark, at + 1), `the tool's text holds "${mark}" more than once`).toBe(-1);
  return at;
}

describe('the stills tool: --hiderider holds from the first still of a job', () => {
  it('the three landmarks stand once each, the first still before the later ones', () => {
    const first = once(FIRST_STILL);
    const later = once(LATER_STILLS);
    once(LAID);
    expect(first).toBeLessThan(later);
  });

  it('the word is laid before the first still is drawn', () => {
    expect(once(LAID)).toBeLessThan(once(FIRST_STILL));
  });

  it('the facts of the first still say that his painter painted nothing', () => {
    const firstStill = text.slice(once(FIRST_STILL), once(LATER_STILLS));
    expect(firstStill).toContain(SAID);
  });

  it('the facts of the later stills say it as before', () => {
    expect(text.slice(once(LATER_STILLS))).toContain(SAID);
  });
});
