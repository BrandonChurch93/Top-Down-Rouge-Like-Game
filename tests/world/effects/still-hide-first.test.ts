// THE STILLS TOOL LAYS --hide ON THE FIRST STILL OF A JOB TOO, AND THAT STILL'S FACTS SAY SO (the keeper's row O3528, Dec 12, 2026;
// src/world/effects/dev/still.mjs). WHY: `--hide <looks>` is a twin's word: the weapons' shapes of those looks are painted by nothing
// (dev.ts, blowHidden), so that a still with them and a still without, the same tick at the same share of it, tell what their painter
// laid and where. The tool lays the word inside its loop of the later stills (`--more`, `--stepson`) alone: the FIRST still of a job,
// the one at `--tick`, is drawn WITH the shapes though the word was asked, and its facts do not name the word. It is the fault
// `--hiderider` had (the row O3506, tests/world/effects/still-hiderider-first.test.ts), left there as a named limit.
//
// WHY THIS WORD IS NOT CURED AS THAT ONE WAS (READ, dev.ts, `paint`): the first still is drawn in both hands, and the page's `paint(on)`
// lays the effects' own lines anew each time (installEffects), the weapons' shapes among them: a word laid BEFORE the first still would
// be painted over by that call and hide nothing. So the word is laid INSIDE the first still's own draw, after `paint(on)` and before
// the picture is shown, in each hand; and the loop of the later stills lays it again as it always did (the tool calls `paint(true)`
// between the first still and that loop).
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
/** The first still of a job is drawn in two hands: the pictures of the pack, then the scene's stand-ins. */
const FIRST_DRAW = "for (const mode of ['painted', 'standin']) {";
/** The first still of a job: the file of the still at `--tick`. */
const FIRST_STILL = 'const file = `${OUT}/level-${name}-t${tick}-${mode}';
/** The loop of the later stills (`--more`, `--stepson`). */
const LATER_STILLS = 'for (const t of more) {';
/** The word laid in the loop of the later stills, as it always was. */
const LAID_LATER = "if (typeof a.hide === 'string') await w.page.evaluate(([ls]) => { for (const l of ls) window.effectsDev.blowHidden(l); }, [a.hide.split(',')]);";
/** The three calls of the page that the first still's draw must hold in this order. */
const PAINT = 'window.effectsDev.paint(on);';
const HIDE = 'window.effectsDev.blowHidden(';
const SHOW = 'window.effectsDev.show(0)';
/** What a still's facts hold where the word was laid (the sheets' scripts read it: assets-src/fx-flare/sheet.py, cure_sheet.py; assets-src/fx-bell/weapons_palettes_sheet.py). */
const SAID = "hidden: { looks: a.hide.split(',')";

/** Where a landmark stands; it stands once, or the clause fails. */
function once(mark: string): number {
  const at = text.indexOf(mark);
  expect(at, `the tool's text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
  expect(text.indexOf(mark, at + 1), `the tool's text holds "${mark}" more than once`).toBe(-1);
  return at;
}

describe('the stills tool: --hide holds on the first still of a job too', () => {
  it('the landmarks stand once each and in their order: the first draw, the first still, the later stills', () => {
    const draw = once(FIRST_DRAW);
    const first = once(FIRST_STILL);
    const later = once(LATER_STILLS);
    expect(draw).toBeLessThan(first);
    expect(first).toBeLessThan(later);
  });

  it('in the first still the word is laid after the page has laid its own lines and before the picture is shown', () => {
    const draw = text.slice(once(FIRST_DRAW), once(FIRST_STILL));
    const paint = draw.indexOf(PAINT);
    const hide = draw.indexOf(HIDE);
    const show = draw.indexOf(SHOW);
    expect(paint, 'the first draw lays the page\'s own lines').toBeGreaterThanOrEqual(0);
    expect(show, 'the first draw shows the picture').toBeGreaterThan(paint);
    expect(hide, 'the first draw lays the word').toBeGreaterThan(paint);
    expect(hide).toBeLessThan(show);
  });

  it('the facts of the first still say which looks were painted by nothing', () => {
    const firstStill = text.slice(once(FIRST_STILL), once(LATER_STILLS));
    expect(firstStill).toContain(SAID);
  });

  it('the later stills lay the word and say it as before', () => {
    expect(once(LAID_LATER)).toBeGreaterThan(once(LATER_STILLS));
    expect(text.slice(once(LATER_STILLS))).toContain(SAID);
  });
});
