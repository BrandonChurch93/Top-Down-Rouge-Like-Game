// THE STILLS TOOL'S WORD --keysshare: EACH STILL OF --keys IS DRAWN AT THE SHARE OF ITS TICK THE WORD NAMES, AND ITS RECORD SAYS THAT SHARE
// (the keeper's row O2569, Dec 14, 2026; src/world/effects/dev/still.mjs; the head dfd6dbd2a9b1c1534dcd4b4644f23c59ceda3119 named this test NOT DONE).
// WHY THE WORD: the scene lays a missile between the place it was and the place it is by the share of the tick a picture is drawn at
// (src/scenes/level/model.ts, hazard: lerp). The stills of `--keys` were drawn at a tick's START, where a thrown piece lies a whole step short of
// its line's end, so three sets of stills made for the sheet of the Runner's knife held BEFORE and AFTER equal byte for byte. The word draws the
// stills of `--keys` at a share from 0 to 1; left out, it is 0 and every older still is drawn as it was. The sheet's script
// (assets-src/fx-knife/line_end_sheet.py) reads the share from each still's record and stops where the sets are not of one share above 0.
//
// WHAT THIS FILE PROVES AND WHAT NOT: the tool starts a browser and no test of the quick list may; so the clauses read THE TOOL'S OWN TEXT, as
// tests/world/effects/still-hide-first.test.ts does: where the word is read, how it is held, where the still of a key is drawn and what its
// record says. Two lines of that text, the reading and the holding, are RUN here as the tool wrote them, on words handed in. They do NOT prove a
// drawn still: that is a ride of the tool, said in the record of the row. A clause that finds its landmark no more, or more than once, fails:
// the text moved and the file is read anew.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

// The time limit of this file's tests is a named number of its own (the lead's rule of Dec 4, 2026, 1:22 AM MT: none stands on vitest's own).
const OWN_LIMIT_MS = 60_000;
vi.setConfig({ testTimeout: OWN_LIMIT_MS });

const TOOL = 'src/world/effects/dev/still.mjs';
const PAGE = 'src/world/effects/dev/dev.ts';
const text = readFileSync(TOOL, 'utf8');
const page = readFileSync(PAGE, 'utf8');

// The landmarks of the tool's text, each word for word as it stands there.
/** Where the tool takes up the word `--keys`. */
const KEYS = "if (typeof a.keys === 'string') {";
/** The word is read: left out, the share is 0, a tick's start. */
const READ = "const keysShare = typeof a.keysshare === 'string' ? Number(a.keysshare) : 0;";
/** The word is held to a share of a tick. */
const HELD = 'if (!(keysShare >= 0 && keysShare <= 1)) throw new Error(`--keysshare ${a.keysshare}: a share of a tick from 0 to 1 is wanted`);';
/** The still of a key is drawn: the page shows the tick and makes the picture. */
const DRAW = 'const shot = await w.page.evaluate(([sh]) => {';
/** The page is shown and the picture is made at ONE share, the one handed in. */
const AT_SHARE = 'window.effectsDev.show(sh); return { url: window.effectsDev.png(sh),';
/** The share handed to that draw is the word's. */
const HANDED = '}, [keysShare]);';
/** What the record of a key's still holds: the share it was drawn at. */
const SAID = 'after: k, share: keysShare, bare,';
/** The page's two calls take the share of the tick (its `alpha`). */
const PAGE_SHOW = '  show(alpha: number): {';
const PAGE_PNG = '  png(alpha: number): string {';

/** Where a landmark stands in a text; it stands once, or the clause fails. */
function once(mark: string, where = text, name = 'the tool'): number {
  const at = where.indexOf(mark);
  expect(at, `${name}'s text holds no "${mark}"`).toBeGreaterThanOrEqual(0);
  expect(where.indexOf(mark, at + 1), `${name}'s text holds "${mark}" more than once`).toBe(-1);
  return at;
}

/** The line of the tool's text a place stands on, whole. */
function lineAt(at: number): string {
  const from = text.lastIndexOf('\n', at) + 1;
  const to = text.indexOf('\n', at);
  return text.slice(from, to < 0 ? text.length : to);
}

/** The tool's own two lines, the reading and the holding, run on the words handed in: the share, or the refusal thrown. */
function shareOf(a: { keysshare?: unknown }): number {
  once(READ);
  once(HELD);
  const run = new Function('a', `${READ}\n${HELD}\nreturn keysShare;`) as (a: { keysshare?: unknown }) => number;
  return run(a);
}

describe('the stills tool: --keysshare draws the stills of --keys at a share of their tick and says it', () => {
  it('the landmarks stand once each and in their order: the keys, the reading, the holding, the draw, the record', () => {
    const keys = once(KEYS);
    const read = once(READ);
    const held = once(HELD);
    const draw = once(DRAW);
    const said = once(SAID);
    expect(keys).toBeLessThan(read);
    expect(read).toBeLessThan(held);
    expect(held).toBeLessThan(draw);
    expect(draw).toBeLessThan(said);
  });

  it('the word left out is a tick\'s start: every older still is drawn as it was', () => {
    expect(shareOf({})).toBe(0);
    // a flag with no value is no share (the tool's words are strings where they carry one)
    expect(shareOf({ keysshare: true })).toBe(0);
  });

  it('a share from a tick\'s start to its end is taken as it is written', () => {
    expect(shareOf({ keysshare: '0' })).toBe(0);
    expect(shareOf({ keysshare: '0.5' })).toBe(0.5);
    expect(shareOf({ keysshare: '1' })).toBe(1);
  });

  it('what is no share of a tick is refused by name, and no still is drawn at it', () => {
    for (const word of ['1.5', '-0.5', 'end', '2']) {
      expect(() => shareOf({ keysshare: word }), `--keysshare ${word}`).toThrow(`--keysshare ${word}: a share of a tick from 0 to 1 is wanted`);
    }
  });

  it('the still of a key is shown and made at one share, the word\'s, on one line of the tool', () => {
    const line = lineAt(once(DRAW));
    expect(line).toContain(AT_SHARE);
    expect(line.trimEnd().endsWith(HANDED), 'the share handed to the draw is the word\'s').toBe(true);
    expect(once(AT_SHARE)).toBeGreaterThan(once(DRAW));
    expect(once(HANDED)).toBeGreaterThan(once(AT_SHARE));
  });

  it('the record of a key\'s still says the share it was drawn at', () => {
    const line = lineAt(once(SAID));
    expect(line.trimStart().startsWith('said.push({ file,'), 'the share is written into the record of the still').toBe(true);
  });

  it('the page\'s two calls take that share: the tick is shown and the picture made by it', () => {
    once(PAGE_SHOW, page, 'the page');
    once(PAGE_PNG, page, 'the page');
  });
});
