// The HUD's parts that lie over the field (R82; the manager's BUILD-44, 2; the lead's mail of Dec 4, 2026,
// 3:35 AM MT: "the contract hands the rectangles ... A writes the field red first, you fill it, D's guard reads
// it"): the row of the weapon slots and the row of the relic slots, one rectangle a part a window, measured on
// the HUD's own composed layout as the window rule pins it; what the app hands at the start and with every
// input `view`. No number of the game is typed: every box is the layout's.
import './fit/limit-loop';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { SyntaxKind } from 'typescript/unstable/ast';
import { createScanner } from 'typescript/unstable/ast/scanner';
import showcase from '../../config/showcase.json';
import { firstRideStart, hudOverGround, viewOf, VIEW_UNITS_PER_L } from '../../src/sim/contract/index';
import type { HudRect } from '../../src/sim/contract/index';
import { HUD_OVER_PARTS, hudOverOf, hudOverPx, hudTopShare, viewInputOf, windowView } from '../../src/ui/hud-top';
import type { BarKind } from '../../src/ui/hud-top';
import { layoutWindow, pinnedRect, textScales } from '../../src/ui/window-rule';
import type { Pin } from '../../src/ui/window-rule';
import { layoutFile, makeCore, quietField, SEED, WINDOW_NAMES, windowOf } from '../app/helpers';

/** The time limit of a test here that rides the real loop, in ms (the lead's rule of Dec 4, 2026, 1:22 AM MT). Its own, named. */
const RIDES_LOOP_MS = 240_000;
/** The time limit of a test here that reads the carried layouts, in ms (the same rule). Its own, named. */
const READS_FILES_MS = 60_000;
/** The tokens after which a `/` divides; after any other it opens a regular expression (as tests/engine-math.test.ts tells them). */
const ENDS_A_VALUE = new Set<SyntaxKind>([
  SyntaxKind.Identifier, SyntaxKind.NumericLiteral, SyntaxKind.BigIntLiteral, SyntaxKind.StringLiteral,
  SyntaxKind.NoSubstitutionTemplateLiteral, SyntaxKind.TemplateTail, SyntaxKind.RegularExpressionLiteral,
  SyntaxKind.CloseParenToken, SyntaxKind.CloseBracketToken, SyntaxKind.CloseBraceToken,
  SyntaxKind.PlusPlusToken, SyntaxKind.MinusMinusToken, SyntaxKind.ThisKeyword, SyntaxKind.SuperKeyword,
  SyntaxKind.TrueKeyword, SyntaxKind.FalseKeyword, SyntaxKind.NullKeyword,
]);
const TRIVIA = new Set<SyntaxKind>([
  SyntaxKind.SingleLineCommentTrivia, SyntaxKind.MultiLineCommentTrivia, SyntaxKind.WhitespaceTrivia, SyntaxKind.NewLineTrivia,
]);

/**
 * A file's CODE ALONE: its text with every comment taken out and all else left letter for letter. The scanner
 * tells a comment from a string, a template's text and a regular expression, so a `//` inside one of those
 * stays. Why: the clause below asks what the app's code holds; a word of a comment is no copy of the HUD's
 * sizes (the join of t64: one comment of src/app/core.ts spoke of "the order of its slots, each by ...").
 */
function codeAlone(text: string): string {
  const s = createScanner(false, undefined, text);
  const braces: boolean[] = []; // true: the brace of a template's ${ }
  let prev: SyntaxKind = SyntaxKind.Unknown;
  let out = '';
  let t = s.scan();
  while (t !== SyntaxKind.EndOfFile) {
    if ((t === SyntaxKind.SlashToken || t === SyntaxKind.SlashEqualsToken) && !ENDS_A_VALUE.has(prev)) t = s.reScanSlashToken();
    if (t === SyntaxKind.TemplateHead) braces.push(true);
    else if (t === SyntaxKind.OpenBraceToken) braces.push(false);
    else if (t === SyntaxKind.CloseBraceToken && braces.pop() === true) {
      t = s.reScanTemplateToken(false);
      if (t === SyntaxKind.TemplateMiddle) braces.push(true);
    }
    if (t !== SyntaxKind.SingleLineCommentTrivia && t !== SyntaxKind.MultiLineCommentTrivia) out += s.getTokenText();
    if (!TRIVIA.has(t)) prev = t;
    t = s.scan();
  }
  return out;
}

const PCT = 100; // per cent: a unit
const WINDOWS = WINDOW_NAMES.filter((name) => typeof (showcase.windows as Record<string, unknown>)[name] === 'object');
const SCALES = textScales();
const BASE = SCALES[0]! * PCT;
const PARTS = Object.keys(HUD_OVER_PARTS);
/** The files of the game that draw the slots over a live field: the HUD's own and the boss's bar's two. */
const DRAWN: [string, string][] = [['hud', 'hud_wave'], ['boss_bar', 'bar_giant'], ['boss_bar', 'bar_level_clear']];
/** The word a slot's piece begins with, by its part: the layouts' own naming (`weapon slot 1`, `relic slot 6`). */
const WORD: Record<string, string> = { weapons: 'weapon slot ', relics: 'relic slot ' };
const KINDS: BarKind[] = ['bar', 'captioned'];

describe('the HUD\'s parts over the field (ViewSize.hudOver)', () => {
  it('names the two rows of slots, and no other part', () => {
    expect(PARTS).toEqual(['weapons', 'relics']);
  });

  it('one rectangle a part a window, in the window\'s px: every slot\'s piece of every file that draws the slots lies in its part\'s, an empty slot counted, at every Text size', () => {
    const lines: string[] = [];
    for (const name of WINDOWS) {
      const win = windowOf(name);
      const lay = layoutWindow(win);
      const cells: string[] = [];
      for (const scale of SCALES) {
        const rects = hudOverPx(lay, scale * PCT);
        expect(rects.map((r) => r.part)).toEqual(PARTS);
        // One rectangle a window at every Text size: the slots do not grow with the words.
        expect(rects).toEqual(hudOverPx(lay, BASE));
        for (const rect of rects) {
          expect(rect.w).toBeGreaterThan(0);
          expect(rect.h).toBeGreaterThan(0);
          expect(rect.x).toBeGreaterThanOrEqual(0);
          expect(rect.y).toBeGreaterThanOrEqual(0);
          expect(rect.x + rect.w).toBeLessThanOrEqual(lay.widthPx);
          expect(rect.y + rect.h).toBeLessThanOrEqual(lay.heightPx);
          let tight = { left: Infinity, top: Infinity, right: -Infinity, bottom: -Infinity };
          for (const [id, moment] of DRAWN) {
            const pieces = layoutFile(id, moment, lay.family, scale).elements.filter((el) => el.name.startsWith(WORD[rect.part]!));
            // The row holds its slots whether or not a thing lies in them: more than one piece, each drawn.
            expect(pieces.length, `${id}/${moment}: the ${rect.part}' pieces`).toBeGreaterThan(1);
            for (const el of pieces) {
              const [x, y, width, height] = el.box as [number, number, number, number];
              const at = pinnedRect(lay, { x, y, width, height }, el.pin as Pin);
              expect(at.x, `${id}/${moment} ${el.name}: left`).toBeGreaterThanOrEqual(rect.x);
              expect(at.y, `${id}/${moment} ${el.name}: top`).toBeGreaterThanOrEqual(rect.y);
              expect(at.x + at.width, `${id}/${moment} ${el.name}: right`).toBeLessThanOrEqual(rect.x + rect.w);
              expect(at.y + at.height, `${id}/${moment} ${el.name}: foot`).toBeLessThanOrEqual(rect.y + rect.h);
              if (id === DRAWN[0]![0]) tight = { left: Math.min(tight.left, at.x), top: Math.min(tight.top, at.y), right: Math.max(tight.right, at.x + at.width), bottom: Math.max(tight.bottom, at.y + at.height) };
            }
          }
          // And no wider than the HUD's own file lays them: the union, not a box round it.
          expect({ x: rect.x, y: rect.y, w: rect.w, h: rect.h }).toEqual({ x: tight.left, y: tight.top, w: tight.right - tight.left, h: tight.bottom - tight.top });
        }
        // The two rows do not lie on each other.
        const [a, b] = rects as [HudRect, HudRect];
        expect(a.y + a.h <= b.y || b.y + b.h <= a.y || a.x + a.w <= b.x || b.x + b.w <= a.x).toBe(true);
        if (scale === SCALES[0]) for (const r of rects) cells.push(`${r.part} x ${r.x} y ${r.y} w ${r.w} h ${r.h} px`);
      }
      const view = windowView(win, lay, makeCore().data, BASE);
      const inL = (view.hudOver ?? []).map((r) => `${r.part} ${[r.x, r.y, r.w, r.h].map((n) => n.toFixed(3)).join(' ')}`);
      lines.push(`${name} (${lay.family}, ${lay.widthPx} by ${lay.heightPx}): ${cells.join(' | ')} | in L at 1.00x (x y w h) ${inL.join(' | ')} | hudTop ${view.hudTop!.toFixed(3)} L`);
    }
    console.log(['HUD OVER, MEASURED', ...lines].join('\n'));
  }, READS_FILES_MS);

  it('in L at 1.00x it is the same rectangle as a share of the window, laid on the view; the whole view of a window carries it beside the strip, for both kinds of bar', () => {
    const data = makeCore().data;
    for (const name of WINDOWS) {
      const win = windowOf(name);
      const lay = layoutWindow(win);
      const plain = viewOf(win.width / win.height, data);
      const px = hudOverPx(lay, BASE);
      const inL = hudOverOf(plain, lay, BASE);
      expect(inL.length).toBe(px.length);
      inL.forEach((r, i) => {
        const p = px[i]!;
        expect(r).toEqual({ part: p.part, x: (p.x / lay.widthPx) * plain.w, y: (p.y / lay.heightPx) * plain.h, w: (p.w / lay.widthPx) * plain.w, h: (p.h / lay.heightPx) * plain.h });
      });
      for (const kind of KINDS) {
        const whole = windowView(win, lay, data, BASE, kind);
        // Beside them the tray's foot (R96; tests/ui/hud-tray.test.ts holds what it is).
        const { hudTray: _tray, ...rest } = whole;
        expect(rest).toEqual({ ...viewOf(win.width / win.height, data, hudTopShare(lay, BASE, kind)), hudOver: inL });
      }
      // With no kind named: the plain bar's, as hudTopShare has it.
      expect(windowView(win, lay, data, BASE)).toEqual(windowView(win, lay, data, BASE, 'bar'));
    }
  }, READS_FILES_MS);

  it('the input `view` carries the list in whole thousandths of L, every time; a view with no part carries no such key', () => {
    const data = makeCore().data;
    for (const name of WINDOWS) {
      const win = windowOf(name);
      const lay = layoutWindow(win);
      const whole = windowView(win, lay, data, BASE);
      const sent = viewInputOf(whole);
      expect(sent.hudOver).toEqual(whole.hudOver!.map((r) => ({ part: r.part, x: Math.round(r.x * VIEW_UNITS_PER_L), y: Math.round(r.y * VIEW_UNITS_PER_L), w: Math.round(r.w * VIEW_UNITS_PER_L), h: Math.round(r.h * VIEW_UNITS_PER_L) })));
      for (const r of sent.hudOver!) for (const n of [r.x, r.y, r.w, r.h]) expect(Number.isInteger(n)).toBe(true);
      const bare = viewOf(win.width / win.height, data, hudTopShare(lay, BASE));
      expect('hudOver' in viewInputOf(bare)).toBe(false);
      expect('hudOver' in viewInputOf({ ...bare, hudOver: [] })).toBe(false);
    }
  }, READS_FILES_MS);

  for (const name of WINDOWS) {
    it(`${name}: the app hands the rectangles at the start of a ride and with every view it sends; the rules hold them, and the ground's reader answers with them`, () => {
      const core = makeCore(name, SEED, quietField);
      const win = windowOf(name);
      const lay = layoutWindow(win);
      const whole = windowView(win, lay, core.data, BASE);
      core.act('menu.title.ride');
      // The start, as the screens begin a ride: hashed as handed.
      expect(core.state()!.meta.start.view).toEqual(whole);
      expect(core.state()!.view.base.hudOver).toEqual(whole.hudOver);
      core.step();
      const ground = hudOverGround(core.state()!);
      expect(ground.map((r) => r.part)).toEqual(PARTS);
      const v = core.state()!.view;
      ground.forEach((r, i) => {
        const o = whole.hudOver![i]!;
        expect(r.x).toBe(v.x - v.w / 2 + o.x * v.zoom);
        expect(r.y).toBe(v.y - v.h / 2 + o.y * v.zoom);
        expect(r.w).toBe(o.w * v.zoom);
        expect(r.h).toBe(o.h * v.zoom);
      });
      // A change of the window: the view sent holds the new window's list.
      const views = () => core.replay()!.inputs.flatMap((e) => (e.type === 'view' ? [e] : []));
      const other = windowOf(WINDOWS.find((n) => n !== name)!);
      const before = views().length;
      core.setWindow(other);
      for (let i = 0; i < core.data.stepHz && views().length === before; i++) core.step();
      expect(views().length).toBe(before + 1);
      const { tick: _tick, ...body } = views().at(-1)!;
      const now = windowView(other, layoutWindow(other), core.data, BASE);
      expect(body).toEqual(viewInputOf(now));
      expect(body.hudOver?.length).toBe(PARTS.length);
      core.step();
      expect(core.state()!.view.base.hudOver).toEqual(body.hudOver!.map((r) => ({ part: r.part, x: r.x / VIEW_UNITS_PER_L, y: r.y / VIEW_UNITS_PER_L, w: r.w / VIEW_UNITS_PER_L, h: r.h / VIEW_UNITS_PER_L })));
    }, RIDES_LOOP_MS);
  }

  it('a ride started with a start of its own is as it was handed: the app writes no list into it', () => {
    const core = makeCore('wide', SEED, quietField);
    const start = firstRideStart(core.data);
    core.startRun(start, SEED, core.capRow());
    expect('hudOver' in core.state()!.meta.start.view).toBe(false);
    expect('hudOver' in core.state()!.view.base).toBe(false);
  }, RIDES_LOOP_MS);

  it('the code of a file is told from its comments: a comment goes, a string, a template and a pattern stay as written', () => {
    const lines = [
      '// weapon slot 1 of a comment',
      'const a = \'weapon slot 1\'; // slot one',
      '/* slot two',
      '   slot three */ const b = `relic slot ${a} // no comment`;',
      'const c = /\\/\\/ slot /.test(b) ? a / 2 : 0; /** slot four */',
    ];
    const code = codeAlone(lines.join('\n'));
    expect(code).toBe([
      '',
      'const a = \'weapon slot 1\'; ',
      ' const b = `relic slot ${a} // no comment`;',
      'const c = /\\/\\/ slot /.test(b) ? a / 2 : 0; ',
    ].join('\n'));
  }, READS_FILES_MS);

  it('is in one place: the app holds no copy of it', () => {
    // THE CODE ALONE (`codeAlone`): what the app would hold of a copy is a line of code (a call of the
    // measure, or the layouts' word of a slot's piece in a string); a comment that speaks of slots holds none.
    const source = codeAlone(readFileSync(fileURLToPath(new URL('../../src/app/core.ts', import.meta.url)), 'utf8'));
    expect(source).toContain('windowView(');
    expect(source).not.toContain('hudOverPx(');
    expect(source).not.toContain('slot ');
  }, READS_FILES_MS);
});
