// THE LEVEL UP HAND IS LAID BY A SCRIPT, BY THE BOXES OF THE PLAN (the lead's sa145 and sm108 of Dec 12, 2026:
// "Your script lays the three layouts of the plans point 6 from its points, none by hand, for every moment of the
// hand and the three Text sizes ... The failing test first, by boxes"). kit/addenda/037-level-up-is-a-moment.md
// rules 4, 5 and 8; kit/addenda/038-level-up-keeps-one-margin.md rules 2 to 5. THE PHONE HELD ON ITS SIDE FIRST.
//
// What a player sees in a file laid so: LEVEL UP at the top and four tools at the bottom, as far from their
// edges as each other; the hint and three cards in a row between them, with as much air above as below; the
// build's two rows lit over the dim and covered by no tag; gold, kills and Pause where the HUD has them,
// touched by nothing; four tools with a count each and no caption; at Text 125 and 150 larger letters on cards
// of the same width.
//
// No number of the game is typed here: the plan's figures are read from the script's own table of inputs
// (src/ui/lay-hand.inputs.json), the window from rules.json, the HUD's boxes from the HUD's own file, what a hand
// says from the carried moment, a capital's height from face-ink.json. STAND-INS of the files (said in each):
// the tools are the kit's small button and its count badge; the plate behind LEVEL UP and the hint's shade are
// plain fills.
import './fit/limit-files';
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import rules from '../../src/data/ui/rules.json';
import { compose } from '../../src/ui/compose';
import ink from '../../src/ui/face-ink.json';
import { grain } from '../../src/ui/hand-face';
import { COMMITTED, addressOf, frameIn } from '../../src/ui/kit-register';
import { widths, wordWidth } from '../../src/ui/own-words';
import partEdges from '../../src/ui/part-edges.json';
import { capsOf, inkRow } from '../../src/ui/strip-words';
import type { LayoutElement, LayoutFile } from '../../src/ui/layouts';
import { pinnedRect } from '../../src/ui/window-rule';
import type { Pin } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';
import { WINDOWS } from '../app/hand-head';
import { makeCore } from '../app/helpers';
import { decodePng } from '../../tools/lib/png.mjs';

const SCRIPT = 'src/ui/lay-hand.mjs';
const INPUTS_FILE = 'src/ui/lay-hand.inputs.json';
const SCREEN = 'level_up';
const LAID = `src/ui/laid/${SCREEN}`;
const CARRIED = `src/ui/layouts/${SCREEN}`;
const HUD = 'src/ui/layouts/hud/hud_wave';
const MAKE = `make them: node ${SCRIPT}`;

interface Family { window_pt: number[]; card_pt: number[]; tool_pt: number; icon_pt: number; hint_pt: number[] }
interface Inputs {
  floors: { finger_pt: number; text_pt: number };
  rule: { within_pt: number; rows_clear_pt: number };
  families: Record<string, Family>;
  tools: { order: string[]; count_pt: number };
  heading: { plate_max_pt: number; clear_pt: number };
  well: { min_pt: number };
  foot?: { clear_pt: number };
  picks?: { shade_pad_pt: number[] };
  hint?: { rim_clear_least_pt: number };
}
const inputs = (existsSync(INPUTS_FILE) ? JSON.parse(readFileSync(INPUTS_FILE, 'utf8')) : { floors: {}, rule: {}, families: {}, tools: { order: [] }, heading: {}, well: {} }) as Inputs;
const SCALES = rules.text_scales;
/** A file's ending names its Text size in parts of a hundred (`_t125`), as the carried files are named. */
const PER_CENT = 100;
/** The middle of a length is its half. */
const HALVES = 2;
const ending = (scale: number) => (scale === SCALES[0] ? '' : `_t${Math.round(scale * PER_CENT)}`);
/** The weight the hand's letters are measured at (src/ui/lay-hand.mjs `WEIGHT`). */
const WEIGHT = '700';
const CAPS = (ink.weights as Record<string, { caps: number }>)[WEIGHT]!.caps;
/** The deepest tail of the face under its baseline, in em (face-ink.json `tails`; src/ui/lay-hand.mjs `TAIL`). */
const TAIL = Math.max(...Object.values((ink.weights as unknown as Record<string, { tails: Record<string, number> }>)[WEIGHT]!.tails));
/** Where a part's picture is painted, in its own pixels from each of its sides (src/ui/part-edges.json: [left, top, right, foot]). */
const EDGES = (partEdges as unknown as { parts: Record<string, { size: number[]; paint: number[] }> }).parts;
const [TALL, FOOT] = [1, 3] as const;
/** Less than this of a file's unit is the rounding of the file's own grain. Not a value of the game. */
const HAIR = 1 / 2;
/** The windows the lead's order names, in its order; the first alone is laid today (sa145 (4)). */
const FAMILIES = ['sideways_phone'];
/**
 * The windows where the hint's ground stands less than the whole clear under the pill's rim (the lead's sa159 of
 * Dec 13, 2026, 12:38 PM MT, (1) and (3): "today that one window"): the phone held on its side at the largest Text size.
 */
const NARROW = [`sideways_phone${ending(Math.max(...SCALES))}`];
const moments = (family: string) => readdirSync(CARRIED).filter((name) => name.endsWith(`_${family}.json`)).map((name) => name.slice(0, -`_${family}.json`.length)).sort();
const json = (path: string) => JSON.parse(readFileSync(path, 'utf8')) as LayoutFile;

type Box = { name: string; x: number; y: number; w: number; h: number; el: LayoutElement };
/** Every piece of a file with its box in the window's points, a child's from its parent's corner. */
function flat(elements: readonly LayoutElement[], dx = 0, dy = 0): Box[] {
  const out: Box[] = [];
  for (const el of elements) {
    if (!Array.isArray(el.box)) continue;
    const [x, y, w, h] = el.box as number[];
    out.push({ name: el.name, x: dx + x!, y: dy + y!, w: w!, h: h!, el });
    out.push(...flat(el.children ?? [], dx + x!, dy + y!));
  }
  return out;
}
const foot = (b: Box) => b.y + b.h;
const right = (b: Box) => b.x + b.w;
const touch = (a: Box, b: Box) => a.x < right(b) && b.x < right(a) && a.y < foot(b) && b.y < foot(a);
const isRow = (name: string) => /^(weapon|relic) slot /.test(name);
const isHand = (name: string) => /^(head |hint|card |tool )/.test(name);

interface Hand { name: string; family: string; scale: number; file: LayoutFile; carried: LayoutFile; hud: LayoutFile; all: Box[]; hand: Box[]; f: Family; W: number; H: number }
const hands: Hand[] = [];
const missing: string[] = [];
for (const family of FAMILIES) for (const moment of moments(family)) for (const scale of SCALES) {
  const name = `${moment}_${family}${ending(scale)}.json`;
  if (!existsSync(`${LAID}/${name}`)) { missing.push(name); continue; }
  const file = json(`${LAID}/${name}`);
  const all = flat(file.elements);
  const top = file.elements.filter((el) => isHand(el.name));
  const f = inputs.families[family]!;
  hands.push({ name, family, scale, file, carried: json(`${CARRIED}/${moment}_${family}.json`), hud: json(`${HUD}_${family}${ending(scale)}.json`), all, hand: flat(top), f, W: f.window_pt[0]!, H: f.window_pt[1]! });
}
const one = (h: Hand, name: string): Box => {
  const found = h.all.filter((b) => b.name === name);
  expect(found.length, `${h.name}: one piece named "${name}"`).toBe(1);
  return found[0]!;
};
const cardsOf = (h: Hand) => h.file.elements.filter((el) => el.name.startsWith('card ')).map((el) => one(h, el.name));
const toolsOf = (h: Hand) => inputs.tools.order.map((id) => `tool ${id}`).filter((name) => h.carried.elements.some((el) => el.name === name)).map((name) => one(h, name));
const inkTop = (b: Box, scale: number) => b.y + b.h / 2 - (CAPS * b.el.size! * (b.el.scales === false ? 1 : scale)) / 2;
/** Where the pill's picture ends: its rim, from its own foot (src/ui/part-edges.json `paint`). */
const rimOf = (h: Hand): number => {
  const pill = one(h, 'head pill'), edge = EDGES[pill.el.part!]!;
  return foot(pill) - (edge.paint[FOOT]! / edge.size[TALL]!) * pill.h;
};
/** Where the kit's pictures lie, from this file. */
const SITE = '../../public/';
/**
 * How far over its box's foot a frame's own paint ends, in the file's points (the lead's ruling sa160 (4) of Dec 13,
 * 2026, row O3640: "the lower gap is reckoned as the page paints it, from the foot of the frames own paint and not
 * from its box, that foot taken from the picture"). Read from the frame's picture (the kit's file, a PNG, by
 * tools/lib/png.mjs), down its middle column, over the rows of its foot slice (the register's `slice.bottom`). A
 * row of the picture is as high on the page as the frame's corners are drawn (src/ui/kit-register.ts `lay`: the
 * corner in points over the top slice), unrounded: no row of the page is reckoned here.
 * PICK (sa160 (4): "Where the paint ends (the gold or the dark edge) is your pick with floor reader 8s read; the rule
 * holds by either"): THE DARK EDGE, PAINT TO PAINT, THE EDGE IN. The frame's paint ends with its dark edge, the
 * darkest row under the gold of its foot slice; a row under that one is not counted. The light of a pixel is its
 * brightest colour times its alpha. MEASURED Dec 13, 2026 on kit/card.frame.default.png, its middle column: gold on
 * rows 114 to 123 (row 123 is (255,222,64)), then row 124 (90,71,23), the edge, row 125 (0,0,0), and one row,
 * 126 (3,3,1), under it, each of them opaque; on the still of the phone on its side at Text 150 the edge is row
 * 934 and row 935 is the field's (4,3,1) (floor reader 8's read).
 * WHAT THE GREEN STANDS ON (floor reader 8's word, 1:48 PM MT): row 126 is painted, in the field's own colour, and
 * the black edge is itself four of 255 from the field; an eye tells neither from the field, and the last row an
 * eye tells is 124. The clause is green because the black edge is counted as the frame's paint. BY THE LAST ROW
 * SEEN (two rows, 0.85 pt) it is red at Text 125 (11.33 over 12.36), and BY THE GOLD (three rows, 1.28 pt) at Text
 * 100 and 125 (18.80 over 19.88, 11.33 over 12.78): of the lead's two, the rule holds by the dark edge alone.
 * NOT RECKONED: a card lower than its two corners, which `lay` draws at a smaller scale (not sought through every window).
 * Undo: `under` is nought (the lower gap is the boxes' own again), or `gold` (the gold).
 */
const footOf = new Map<string, number>();
const paintFoot = (el: LayoutElement): number => {
  const part = el.part!, row = COMMITTED.parts[part]!, corner = frameIn(COMMITTED, part, el.slice_pt)!.corner;
  if (!footOf.has(part)) {
    const picture = decodePng(readFileSync(new URL(SITE + addressOf(row.file), import.meta.url))) as { width: number; height: number; data: Uint8Array };
    const channels = picture.data.length / (picture.width * picture.height);
    const light = (y: number): number => {
      const [r, g, b, a] = picture.data.subarray((y * picture.width + Math.floor(picture.width / HALVES)) * channels);
      return Math.max(r!, g!, b!) * a!;
    };
    // From the foot up: the rows of the foot slice, the first of them that is gold (half the slice's brightest light), and
    // the darkest row under the gold, the edge. `under`: how many rows lie under the edge.
    const rows = Array.from({ length: row.slice!.bottom }, (_, n) => light(picture.height - 1 - n));
    const gold = rows.findIndex((l) => l >= Math.max(...rows) / HALVES);
    const under = rows.indexOf(Math.min(...rows.slice(0, gold)));
    expect(under >= 0 && under < gold, `${part}: a dark edge stands under the gold of its foot slice (${under} under ${gold})`).toBe(true);
    footOf.set(part, under - (row.bleed?.bottom ?? 0));
  }
  return (footOf.get(part)! * corner) / row.slice!.top;
};
/** The two gaps of 038 rule 3 (b) as a file lays them: from the pill to the ink of the hint, from the cards to the count plates. */
const gapsOf = (h: Hand): [number, number] => {
  const counts = h.hand.filter((b) => / (count|xp)$/.test(b.name));
  return [inkTop(one(h, 'hint'), h.scale) - foot(one(h, 'head pill')), Math.min(...counts.map((b) => b.y)) - Math.max(...cardsOf(h).map(foot))];
};
/**
 * THE LAW OF THE GROUND AND THE PILL'S RIM (the lead's sa159 of Dec 13, 2026, 12:38 PM MT, (1), in the place of
 * his sa157 (3) (ii)): "the padding of the ground gives first, but only down to the depth of the deepest tail;
 * from there the clear gap between the drawn edge of the ground and the rim of the pill gives. It is 2 pt wherever
 * (b), (c) and (d) leave it; where they do not, it is what they leave ..., never under 1 pt. Under 1 pt: STOP and
 * ONE line to me." Null where a ground holds that law, else what is wrong with it. The 2 pt are the rows' clear
 * of the inputs (`rule.rows_clear_pt`), the least their `hint.rim_clear_least_pt`.
 */
const rimFault = (h: Hand, ground: { y: number; h: number }): string | null => {
  const hint = one(h, 'hint'), clear = grain(ground.y - rimOf(h)), least = inputs.hint?.rim_clear_least_pt;
  if (least === undefined) return `${INPUTS_FILE} names no least clear under the pill's rim (hint.rim_clear_least_pt)`;
  if (clear < least) return `${h.name}: STOP, ONE LINE TO THE LEAD (sa159 (1)): the hint's ground stands ${clear} pt under the pill's rim, the least is ${least} pt`;
  if (clear >= inputs.rule.rows_clear_pt) return null;
  // Under the whole clear only where the padding has given down to the deepest tail, and the hint stands as low as rule 3 (b) lets it.
  const over = inkTop(hint, h.scale) - ground.y, tail = TAIL * hint.el.size! * h.scale;
  if (over - tail >= HAIR) return `${h.name}: the clear is ${clear} pt while ${over} pt of ground stand over the capitals, the deepest tail is ${tail} pt: the padding gives first`;
  const [upper, lower] = gapsOf(h);
  if (inputs.rule.within_pt - (upper - lower) >= HAIR) return `${h.name}: the clear is ${clear} pt while the hint stands ${upper} pt under the pill, the count plates ${lower} pt under the cards: rule 3 (b) leaves the clear more`;
  return null;
};

/** The painter, for its own sums of a word's place; asked for once a page's `navigator` stands, which its drawing library reads as it loads. */
type Paint = typeof import('../../src/ui/paint');
let paint: Paint;
beforeAll(async () => {
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  paint = await import('../../src/ui/paint');
  // The widths' table, so that the composer tells a word its lines as the page does (src/ui/line-break.ts `linesTold`).
  await widths();
});

describe('the Level up hand is laid by its script, by the boxes of the plan (addenda 037 rule 8 and 038)', () => {
  it('every moment of the hand stands laid for the three Text sizes, and each file is what the script lays', () => {
    expect(existsSync(INPUTS_FILE), `${INPUTS_FILE}: the table of the plan's figures`).toBe(true);
    expect(missing, MAKE).toEqual([]);
    expect(hands.length).toBe(FAMILIES.reduce((n, family) => n + moments(family).length * SCALES.length, 0));
    expect(hands.length).toBeGreaterThan(0);
    const check = spawnSync(process.execPath, [SCRIPT, '--check'], { encoding: 'utf8' });
    expect(`${check.status}: ${check.stdout}${check.stderr}`.trim(), MAKE).toMatch(/^0: /);
  });

  it('gold, kills and Pause stand where the HUD has them and no piece of the hand touches them (sm108, F1)', () => {
    expect(hands.length).toBeGreaterThan(0);
    for (const h of hands) {
      for (const name of ['gold plate', 'kills plate', 'Pause']) {
        const hud = h.hud.elements.find((el) => el.name === name)!;
        const laid = one(h, name);
        expect([laid.el.box, laid.el.pin], `${h.name}: ${name}`).toEqual([hud.box, hud.pin]);
        expect(h.hand.filter((b) => touch(b, laid)).map((b) => b.name), `${h.name}: on ${name}`).toEqual([]);
      }
    }
  });

  it('the build\'s rows stand lit over the dim at the HUD\'s boxes, the rest of the HUD under it, and no piece of the hand lies on a row', () => {
    expect(hands.length).toBeGreaterThan(0);
    for (const h of hands) {
      const names = h.file.elements.map((el) => el.name);
      const dim = names.indexOf('dim layer');
      expect(dim, `${h.name}: a dim layer`).toBeGreaterThan(0);
      const rows = h.hud.elements.filter((el) => isRow(el.name));
      expect(rows.length).toBeGreaterThan(0);
      for (const row of rows) {
        const at = names.indexOf(row.name);
        expect(at, `${h.name}: ${row.name} over the dim`).toBeGreaterThan(dim);
        expect(h.file.elements[at], `${h.name}: ${row.name}`).toEqual(row);
        const box = one(h, row.name);
        expect(h.hand.filter((b) => touch(b, box)).map((b) => b.name), `${h.name}: on ${row.name}`).toEqual([]);
      }
      for (const el of h.hud.elements.filter((piece) => piece.pin !== undefined && !isRow(piece.name))) {
        const at = names.indexOf(el.name);
        expect(at >= 0 && at < dim, `${h.name}: ${el.name} under the dim`).toBe(true);
      }
      expect(names.slice(dim + 1).every((name) => isRow(name) || isHand(name)), `${h.name}: over the dim the rows and the hand alone`).toBe(true);
    }
  });

  it('the top of a card\'s tag stays the plan\'s clear under the build\'s rows (038 l.43, rule 5)', () => {
    expect(hands.length).toBeGreaterThan(0);
    let tags = 0;
    for (const h of hands) {
      const rowsFoot = Math.max(...flat(h.hud.elements.filter((el) => isRow(el.name))).map(foot));
      for (const tag of h.hand.filter((b) => b.name.startsWith('badge '))) {
        tags += 1;
        expect(tag.y, `${h.name}: ${tag.name}`).toBeGreaterThanOrEqual(rowsFoot + inputs.rule.rows_clear_pt);
      }
    }
    expect(tags).toBeGreaterThan(0);
  });

  it('038 rule 3 (a): the tools\' rim stands as far over the bottom edge as the ink of LEVEL UP under the top edge', () => {
    expect(hands.length).toBeGreaterThan(0);
    for (const h of hands) {
      const top = inkTop(one(h, 'head word'), h.scale);
      const under = h.H - Math.max(...toolsOf(h).map(foot));
      expect(top, `${h.name}: the ink of LEVEL UP inside the window`).toBeGreaterThan(0);
      expect(Math.abs(top - under), `${h.name}: ${top} over, ${under} under`).toBeLessThanOrEqual(inputs.rule.within_pt);
    }
  });

  it('038 rule 3 (b) and (c): as much clear from the pill to the ink of the hint as from the cards to the count plates, and every group centred across', () => {
    expect(hands.length).toBeGreaterThan(0);
    for (const h of hands) {
      const pill = one(h, 'head pill'), hint = one(h, 'hint'), cards = cardsOf(h), tools = toolsOf(h);
      const counts = h.hand.filter((b) => / (count|xp)$/.test(b.name));
      expect(counts.length, `${h.name}: count plates`).toBeGreaterThan(0);
      const upper = inkTop(hint, h.scale) - foot(pill);
      const lower = Math.min(...counts.map((b) => b.y)) - Math.max(...cards.map(foot));
      expect(upper, `${h.name}: the upper gap`).toBeGreaterThanOrEqual(0);
      expect(lower, `${h.name}: the lower gap`).toBeGreaterThanOrEqual(0);
      expect(Math.abs(upper - lower), `${h.name}: ${upper} above, ${lower} below`).toBeLessThanOrEqual(inputs.rule.within_pt);
      for (const group of [[one(h, 'head word')], [pill], cards, tools]) {
        const left = Math.min(...group.map((b) => b.x)), over = h.W - Math.max(...group.map(right));
        expect(Math.abs(left - over), `${h.name}: ${group[0]!.name} centred`).toBeLessThanOrEqual(inputs.rule.within_pt);
      }
      // WHERE THE HINT STANDS ACROSS is its own clause, the next (the lead's sa157 (3) (i), amended by sa158 (2)).
      // Top to bottom, none on another: the letters, the pill, the hint, the cards with their tags, the tools.
      const tagsTop = Math.min(...cards.map((b) => b.y), ...h.hand.filter((b) => b.name.startsWith('badge ')).map((b) => b.y));
      const order = [inkTop(one(h, 'head word'), h.scale), pill.y, foot(pill), hint.y, foot(hint), tagsTop, Math.max(...cards.map(foot)), Math.min(...counts.map((b) => b.y))];
      expect(order, `${h.name}: top to bottom`).toEqual([...order].sort((a, b) => a - b));
    }
  });

  // THE HINT'S PLACE (the lead's sa157 of Dec 13, 2026, 11:27 AM MT, (3) with his picks (i) to (iii), and his
  // sa158 of 11:33 AM MT, (1), (2) and (4)). A CLAUSE TURNED: until now the clause above held the script's own
  // PICK, the hint starting the rule's clear to the right of the rows with its whole padding, 16.2 pt right of
  // the middle at Text 150; and no clause held the ground off the pill.
  //  (ii)  between the ground's drawn edge and the pill's rim the clear of `rule.rows_clear_pt` stays ("no less
  //        than the 2 pt the same file asks between a tag and the build rows; where there is no room for it, the
  //        ground's own padding gives way first"). The pill's rim is where its picture's paint ends
  //        (src/ui/part-edges.json `paint`). TURNED BY THE LEAD'S sa159 of 12:38 PM MT, (1) (this clause read
  //        "the clear is the rows' clear or more" at every hand): the padding gives down to the deepest tail
  //        and no further, and from there the clear gives, never under its least (`rimFault`, its teeth in the
  //        clause after this one); his (3): the clause "names the windows where the clear is under 2 pt (today
  //        that one window ...) and turns red in its own words where a second gets there" (`NARROW`).
  //  (iii) nothing is made smaller: the hint keeps the plan's size, on one line; its ground lies on no lit piece.
  //  (i)   across, the words stand on the page's middle wherever they fit there with the rows' clear; where they
  //        do not, "the ground keeps the 2 pt clear off the build rows; its side padding gives ground down to
  //        what its top padding is after my pick (ii), so the padding reads even all round; the words then stand
  //        right of the middle by what that forces and no more" (sa158 (1)); "the test says the offset is the one
  //        the clear and the padding force, within 1 pt, and that it is nought wherever centred fits" (sa158 (2)).
  //  (4)   "No side padding of nought: letters at the rim of their ground read worse".
  // PICK (the script's, src/ui/lay-hand.mjs; sa158 says "top padding" and no line says from where it is
  // measured): THE PADDING IS WHAT THE EYE READS, from the ground's edge to the ink of the letters, as 038 l.63
  // measures the gap above the hint to the ink. To undo: `over` is `hint.y - ground.y`.
  it('the hint stands on the page\'s middle, on a ground clear of the pill\'s rim and of every lit piece; where the middle is not free it stands as near as the rows\' clear and an even padding allow (sa157 (3), sa158)', () => {
    expect(hands.length).toBeGreaterThan(0);
    const { within_pt: within, rows_clear_pt: clear } = inputs.rule;
    const padAcross = inputs.picks?.shade_pad_pt[0];
    expect(padAcross, `${INPUTS_FILE}: the ground's padding across`).toBeGreaterThan(0);
    const pressed: string[] = [];
    const narrow = new Set<string>();
    for (const h of hands) {
      const pill = one(h, 'head pill'), hint = one(h, 'hint'), ground = one(h, 'hint shade');
      const letters = hint.el.size! * h.scale;
      // (iii) NOTHING IS MADE SMALLER: the plan's size, one line.
      expect(Math.abs(hint.el.size! - (h.f.hint_pt[1]! - h.f.hint_pt[0]!)), `${h.name}: the hint's size ${hint.el.size}`).toBeLessThan(HAIR);
      expect(Math.abs(hint.h - letters), `${h.name}: the hint on one line, ${hint.h} high`).toBeLessThan(HAIR);
      expect([ground.x, ground.w], `${h.name}: the ground lies with the hint across`).toEqual([hint.x, hint.w]);
      // (ii) THE PILL'S RIM.
      const edge = EDGES[pill.el.part!]!;
      const rim = foot(pill) - (edge.paint[FOOT]! / edge.size[TALL]!) * pill.h;
      expect(rimFault(h, ground), `${h.name}: the ground's edge at ${ground.y}, the pill's rim at ${rim}`).toBeNull();
      if (grain(ground.y - rim) < clear) narrow.add(`${h.family}${ending(h.scale)}`);
      // (iii) NOTHING LIT IS COVERED: over the dim the ground lies on its own words alone.
      const dim = h.file.elements.findIndex((el) => el.name === 'dim layer');
      const lit = flat(h.file.elements.slice(dim + 1)).filter((b) => b.el !== hint.el && b.el !== ground.el);
      expect(lit.filter((b) => touch(b, ground)).map((b) => b.name), `${h.name}: under the hint's ground`).toEqual([]);
      // (i) ACROSS.
      const said = wordWidth(hint.el, h.file)!;
      expect(said, `${h.name}: the width of the hint's words`).toBeGreaterThan(0);
      const over = inkTop(hint, h.scale) - ground.y, beside = (ground.w - said) / HALVES;
      const plan = padAcross! * h.scale, least = Math.min(plan, over);
      const rows = flat(h.hud.elements.filter((el) => isRow(el.name))).filter((row) => row.y < foot(ground) && ground.y < foot(row) && row.x < h.W / HALVES);
      const left = Math.max(...rows.map(right), -Infinity) + clear;
      const middle = (h.W - said) / HALVES;
      const owedPad = Math.min(plan, Math.max(least, middle - left));
      const owedX = Math.max(middle - owedPad, left);
      const off = ground.x + beside - middle;
      const told = `${h.name}: the words ${said} wide begin ${off} right of the middle; the ground at ${ground.x} with ${beside} beside and ${over} over the ink; the rows' clear ends at ${left}`;
      expect(Math.abs(beside - owedPad), told).toBeLessThanOrEqual(within);
      expect(Math.abs(ground.x - owedX), told).toBeLessThanOrEqual(within);
      expect(beside, told).toBeGreaterThan(0);
      if (middle - least >= left) expect(Math.abs(off), `CENTRED FITS. ${told}`).toBeLessThan(HAIR);
      else {
        pressed.push(h.name);
        expect(Math.abs(off - (left + least - middle)), `THE OFFSET THE CLEAR AND THE PADDING FORCE. ${told}`).toBeLessThanOrEqual(within);
        expect(Math.abs(beside - over), `EVEN ALL ROUND. ${told}`).toBeLessThanOrEqual(within);
      }
      // THE WORD ON THE MIDDLE OF ITS GROUND, where the page sets it (the clause "as the page sets it, 038 rule 3
      // (b)" below): as much of the ground over the capitals as under the baseline.
      const base = foot(ground) - (inkTop(hint, h.scale) + CAPS * letters);
      expect(Math.abs(over - base), `${h.name}: ${over} of the ground over the capitals, ${base} under the baseline`).toBeLessThan(HAIR);
      // (4) NO LETTER AT THE RIM: the ground's round ends hold the ink of the first and the last letter, from
      // the capitals' top to the deepest tail. EVERY TAIL INSIDE THE GROUND (sa159 (3)); the padding gives "down
      // to the depth of the deepest tail" (sa159 (1)), so a tail may end ON the ground's foot, to the file's
      // grain, and never under it (this line read "greater than nought").
      const round = Math.min(ground.el.radius ?? 0, ground.h / HALVES);
      const under = foot(ground) - (inkTop(hint, h.scale) + (CAPS + TAIL) * letters);
      for (const [edgeName, down] of [['top', over], ['foot', under]] as const) {
        expect(grain(down), `${h.name}: the ink inside the ground's ${edgeName}`).toBeGreaterThanOrEqual(0);
        const [dx, dy] = [round - beside, round - down];
        if (dx > 0 && dy > 0) expect(grain(Math.hypot(dx, dy) - round), `${h.name}: the ink's corner at the ${edgeName} stands ${Math.hypot(dx, dy)} from the middle of an end ${round} round`).toBeLessThanOrEqual(0);
      }
    }
    // The pressed place is met in the folder: where it were not, the clause above would hold nothing of sa158.
    expect(pressed, 'the hands whose hint is pressed off the middle').not.toEqual([]);
    // THE WINDOWS WHERE THE CLEAR UNDER THE PILL'S RIM IS LESS THAN WHOLE (sa159 (3)): named, and no other.
    expect([...narrow], `the windows whose hint's ground stands less than ${clear} pt under the pill's rim: a window that is not named here is ONE LINE TO THE LEAD before it is named`).toEqual(NARROW);
  });

  it('TEETH, made cases: a ground laid into the whole clear with its padding whole is told, and one laid under the least; the ground of the window named is not', () => {
    const { rows_clear_pt: whole } = inputs.rule;
    const least = inputs.hint?.rim_clear_least_pt;
    expect(least, `${INPUTS_FILE}: the least clear under the pill's rim`).toBeGreaterThan(0);
    const clearOf = (h: Hand) => grain(one(h, 'hint shade').y - rimOf(h));
    const free = hands.find((h) => clearOf(h) >= whole + HAIR && rimFault(h, one(h, 'hint shade')) === null);
    const held = hands.find((h) => clearOf(h) < whole);
    expect(free, 'a hand whose ground stands free under the pill').toBeDefined();
    expect(held, 'a hand whose ground stands less than the whole clear under the pill').toBeDefined();
    if (free === undefined || held === undefined || least === undefined) return;
    expect(rimFault(held, one(held, 'hint shade')), held.name).toBeNull();
    // Laid between the least and the whole clear, its padding as it was: the padding gives first.
    const ground = one(free, 'hint shade');
    expect(rimFault(free, { y: rimOf(free) + (least + whole) / HALVES, h: ground.h }), free.name).toMatch(/the padding gives first/);
    // Laid under the least: STOP, whatever else holds.
    for (const h of [free, held]) expect(rimFault(h, { y: rimOf(h) + least / HALVES, h: one(h, 'hint shade').h }), h.name).toMatch(/^.*STOP, ONE LINE TO THE LEAD/);
  });

  it('the plate behind LEVEL UP holds the letters, is no wider than its room and stands clear of the health bar and the gold plate (sm108, F4 (c))', () => {
    expect(hands.length).toBeGreaterThan(0);
    for (const h of hands) {
      const plate = one(h, 'head plate'), word = one(h, 'head word');
      expect(plate.w, `${h.name}: the plate's width`).toBeLessThanOrEqual(inputs.heading.plate_max_pt);
      // The ink of the capitals: as far under the box's top as over its foot.
      const ink = inkTop(word, h.scale), inkFoot = word.y + foot(word) - ink;
      expect(plate.x <= word.x && right(word) <= right(plate), `${h.name}: the letters on the plate, across`).toBe(true);
      expect(plate.y <= ink && inkFoot <= foot(plate), `${h.name}: the letters' ink ${ink} to ${inkFoot} on the plate ${plate.y} to ${foot(plate)}`).toBe(true);
      for (const name of ['health bar', 'gold plate']) {
        const near = one(h, name), clear = inputs.heading.clear_pt;
        const grown: Box = { ...plate, x: plate.x - clear, y: plate.y - clear, w: plate.w + clear + clear, h: plate.h + clear + clear };
        expect(touch(grown, near), `${h.name}: the plate nearer than its clear to ${name}`).toBe(false);
      }
    }
  });

  it('the floors of LR125 as addendum 037 rule 8 holds them: every finger control the floor square or more, no letters under the floor', () => {
    expect(hands.length).toBeGreaterThan(0);
    for (const h of hands) {
      for (const b of [...cardsOf(h), ...toolsOf(h)]) {
        expect(Math.min(b.w, b.h), `${h.name}: ${b.name}`).toBeGreaterThanOrEqual(inputs.floors.finger_pt);
      }
      const worded = h.hand.filter((b) => b.el.size !== undefined);
      expect(worded.length).toBeGreaterThan(0);
      for (const b of worded) {
        expect(b.el.size! * (b.el.scales === false ? 1 : h.scale), `${h.name}: ${b.name}`).toBeGreaterThanOrEqual(inputs.floors.text_pt);
      }
    }
  });

  it('the cards keep their width at Text 125 and 150, stand in one row of one height, and say what the carried moment says', () => {
    expect(hands.length).toBeGreaterThan(0);
    for (const h of hands) {
      const cards = cardsOf(h);
      const carried = h.carried.elements.filter((el) => el.name.startsWith('card '));
      expect(cards.map((b) => b.name), h.name).toEqual(carried.map((el) => el.name));
      expect(cards.length).toBeGreaterThan(0);
      for (const [i, card] of cards.entries()) {
        expect(card.w, `${h.name}: ${card.name} wide`).toBe(h.f.card_pt[0]);
        expect([card.y, card.h], `${h.name}: ${card.name} in the row`).toEqual([cards[0]!.y, cards[0]!.h]);
        if (i > 0) expect(card.x, `${h.name}: ${card.name} beside its neighbour`).toBeGreaterThan(right(cards[i - 1]!));
        const own = card.name.slice('card '.length);
        const was = carried[i]!.children ?? [];
        const said = (el: LayoutElement | undefined) => (el === undefined ? undefined : [el.text_key, el.name_id, el.vars]);
        expect(said(card.el.children!.find((el) => el.name === `${own} name`)), `${h.name}: ${own} name`).toEqual(said(was.find((el) => el.name === `${own} name`)));
        const line = was.find((el) => el.name === `${own} description`) ?? was.find((el) => el.name === `${own} stat 1`);
        expect(said(card.el.children!.find((el) => el.name === `${own} line`)), `${h.name}: ${own} line`).toEqual(said(line));
        // Every piece of a card inside it, but the tags, which stand on its top edge.
        for (const b of flat(card.el.children!, card.x, card.y).filter((piece) => !piece.name.startsWith('badge '))) {
          expect(b.x >= card.x && right(b) <= right(card) && b.y >= card.y && foot(b) <= foot(card), `${h.name}: ${b.name} inside ${card.name}`).toBe(true);
        }
      }
    }
  });

  // FOUND ON THE FIRST STILL (Dec 13, 2026, 1:09 AM MT; the lead's sa149 holds it): a statement of two lines (the
  // Whetstone's) ran under the foot of the card's frame at all three Text sizes, its second line cut half through
  // at Text 100. The clause before this one asks the boxes inside the card's box; the frame's own band lies
  // inside that box, and the script kept only its step there.
  it('what a card says stays inside the band of its frame: no letter of its last line under the frame\'s foot', () => {
    expect(hands.length).toBeGreaterThan(0);
    const face = ink as unknown as { rise: number; fall: number; weights: Record<string, { tails: Record<string, number> }> };
    // The deepest tail of the face under its baseline, in em (face-ink.json `tails`: g, j, p, q, y).
    const tail = Math.max(...Object.values(face.weights[WEIGHT]!.tails));
    for (const h of hands) {
      for (const card of cardsOf(h)) {
        const frame = frameIn(COMMITTED, card.el.part!, card.el.slice_pt);
        expect(frame, `${h.name}: ${card.name} is a frame of the kit with a band`).not.toBeNull();
        const band = frame!.band;
        const says = flat(card.el.children!, card.x, card.y).filter((piece) => !piece.name.startsWith('badge ') && piece.el.style !== undefined);
        expect(says.length, `${h.name}: ${card.name} says something`).toBeGreaterThan(0);
        for (const b of says) {
          expect(b.x >= card.x + band && right(b) <= right(card) - band && b.y >= card.y + band, `${h.name}: ${b.name} inside the band of ${card.name} at its sides and head`).toBe(true);
          // The foot by the INK: the browser lays a line of the face by its own rise and fall in the middle of
          // the line's height, so the baseline of the last line and the deepest tail under it are told.
          const size = b.el.size! * (b.el.scales === false ? 1 : h.scale);
          const high = b.el.line_height ?? 1;
          const lines = b.el.lines ?? 1;
          const block = lines * high * size;
          const under = b.y + b.h / HALVES + block / HALVES - high * size + ((high - face.rise - face.fall) / HALVES + face.rise + tail) * size;
          expect(under, `${h.name}: the ink of ${b.name} ends ${(under - (foot(card) - band)).toFixed(1)} pt under the frame's band (${band.toFixed(1)} pt) of ${card.name}`).toBeLessThanOrEqual(foot(card) - band);
        }
      }
    }
  });

  // FOUND ON THE STILLS AFTER THE FIRST CURE (the lead's sa151 (3) of Dec 13, 2026, 1:32 AM MT, by his eye and a
  // count of pixel rows: "at Text 100 the tails of the lower line reach the inner dark line of the rim, no clear
  // row between"; "my wish is that no tail touches that line at any Text size (one clear point, or what your rule
  // gives)"). The clause above reckons the ink as a browser lays a line, the face in the middle of its height.
  // THE PAGE SETS A BLOCK OF LINES ANOTHER WAY (src/ui/strip-words.ts `capsOnPlates`, the lead's ruling (A) of
  // Dec 7, 2026: "a block of lines by the top of its first capitals and its last baseline"; a word of one line
  // by its capitals; src/ui/paint.ts `wordPlace`: the first baseline on a whole point): MEASURED on the stills,
  // the last baseline of the Whetstone's two lines stood 2 pt lower than that clause reckons at Text 100 and 125.
  // So this clause asks the page itself: the composer's own items in every window of the family, each baseline
  // by the painter's own sums, the deepest tail of the face under it.
  it('as the page sets it, no tail of what a card says touches the band of its frame, and a clear the inputs name stands between (sa151 (3))', () => {
    expect(hands.length).toBeGreaterThan(0);
    const face = ink as unknown as { rise: number; fall: number; weights: Record<string, { tails: Record<string, number>; hangs: Record<string, number> }> };
    const clear = inputs.foot?.clear_pt;
    const said = (text: string) => text.replace(/\s+/g, ' ').trim();
    const touching: string[] = [];
    let asked = 0;
    for (const window of WINDOWS) {
      const core = makeCore(window);
      const lay = core.layout();
      const unit = core.window().deviceScale;
      for (const h of hands.filter((hand) => hand.family === lay.family)) {
        const { items, controls } = compose(h.file, lay, { overScene: true, words, nameOf, deviceScale: unit });
        for (const card of cardsOf(h)) {
          const drawn = controls.find((c) => c.name === card.name)!.drawn;
          const band = frameIn(COMMITTED, card.el.part!, card.el.slice_pt)!.band * lay.pxPerUnit;
          for (const el of card.el.children!.filter((child) => child.text_key !== undefined && !child.name.startsWith('badge '))) {
            const text = said(words(el.text_key!, el.vars as Record<string, string | number> | undefined));
            const item = items.find((it) => it.kind === 'text' && said(it.told?.join(' ') ?? it.text) === text && it.rect.x >= drawn.x && it.rect.x + it.rect.width <= drawn.x + drawn.width && it.rect.y >= drawn.y);
            expect(item, `${window}, ${h.name}: the composer lays "${text}" of ${card.name}`).toBeDefined();
            if (item === undefined || item.kind !== 'text') continue;
            asked += 1;
            const lines = item.told?.length ?? 1;
            const line = item.sizePx * Math.max(item.lineHeight, 1);
            const weights = face.weights[String(item.weight)]!;
            // The deepest ink under the baseline of the last line: the tails and the hanging marks of its own letters.
            const last = item.told?.[lines - 1] ?? item.text;
            const deep = Math.max(0, ...[...last].map((letter) => weights.tails[letter] ?? weights.hangs[letter] ?? 0)) * item.sizePx;
            // A word of one line set by its capitals: their middle at the middle of its box (`inkRow`), less its lift.
            const caps = item.caps === true && lines === 1 ? capsOf(item.sizePx, item.weight) : null;
            // Else the painter's own place: the lines' block in the box, the first baseline on a whole point. A canvas
            // whose own baseline is told as nothing over its top gives the baseline itself (`lineBox`, `wordPlace`).
            const base = caps !== null
              ? item.rect.y + item.rect.height / HALVES + caps / HALVES - (item.lift ?? 0)
              : paint.wordPlace(item.rect, 'left', item.valign, 0, paint.lineBox(line, lines, { ascent: 0, content: line }, { rise: Math.round((face.rise * item.sizePx) / unit), fall: Math.round((face.fall * item.sizePx) / unit), unit }), 1).y;
            const under = base + (lines - 1) * line + deep;
            // The clear whole: the half point a baseline may be moved to stand on a whole point is the layer's to keep.
            const most = drawn.y + drawn.height - band - (clear ?? 0) * lay.pxPerUnit;
            if (under > most) touching.push(`${window}, ${h.name}: "${text}" of ${card.name} ends ${((under - most) / lay.pxPerUnit).toFixed(2)} pt too low`);
          }
        }
      }
    }
    expect(asked, 'the sayings asked').toBeGreaterThan(0);
    expect(touching).toEqual([]);
    expect(clear ?? 0, `${INPUTS_FILE} names the clear between a card's last ink and its frame's band (foot.clear_pt)`).toBeGreaterThan(0);
  });

  // AS THE PAGE SETS IT (row O3640). MEASURED on the stills of Dec 13, 2026, 11:58 AM MT, the phone on its side at
  // Text 150: the hint's capitals 6.8 pt under the pill where the clause of rule 3 (b) above reckons 4.4 pt from the
  // hint's box, and 4.4 pt between the cards and the count plates. The composer sets a word that is alone on its
  // ground with its capitals on the ground's middle (src/ui/strip-words.ts `capsOnPlates`, its last pass: "A WORD
  // ALONE ON A THING, OVER THE MIDDLE OF ITS FACE, STANDS ON THAT MIDDLE where its box does not"), so a ground that
  // is not even over and under the hint's box carries the hint off the place the file reckons. This clause reads the
  // capitals where the page paints them: from the word the composer lays, by the painter's own sums.
  it('as the page sets it, 038 rule 3 (b): the hint\'s capitals stand as far under the pill as the count plates under the cards', () => {
    expect(hands.length).toBeGreaterThan(0);
    const face = ink as unknown as { rise: number; fall: number };
    const said = (text: string) => text.replace(/\s+/g, ' ').trim();
    const off: string[] = [];
    let asked = 0;
    for (const window of WINDOWS) {
      const core = makeCore(window);
      const lay = core.layout();
      const unit = core.window().deviceScale;
      for (const h of hands.filter((hand) => hand.family === lay.family)) {
        const { items } = compose(h.file, lay, { overScene: true, words, nameOf, deviceScale: unit });
        const pill = one(h, 'head pill'), hint = one(h, 'hint'), shade = one(h, 'hint shade'), cards = cardsOf(h);
        const counts = h.hand.filter((b) => / (count|xp)$/.test(b.name));
        const text = said(words(hint.el.text_key!, hint.el.vars as Record<string, string | number> | undefined));
        const at = items.findIndex((it) => it.kind === 'text' && said(it.told?.join(' ') ?? it.text) === text);
        const item = items[at];
        // The ground the word stands on: the plain fill the composer lays last before it.
        const ground = items.slice(0, Math.max(at, 0)).reverse().find((it) => it.kind === 'rect' && it.fill !== null && it.piece === undefined);
        expect(item, `${window}, ${h.name}: the composer lays "${text}"`).toBeDefined();
        expect(ground, `${window}, ${h.name}: the composer lays the hint's ground`).toBeDefined();
        if (item === undefined || item.kind !== 'text' || ground === undefined) continue;
        asked += 1;
        const high = capsOf(item.sizePx, item.weight)!;
        const line = item.sizePx * Math.max(item.lineHeight, 1);
        // A word of one line set by its capitals: their middle at the middle of its box, less its lift, ON A WHOLE PIXEL as
        // the painter lays it (src/ui/strip-words.ts `inkRow`, by which src/ui/paint.ts `wordSpot` puts such a word; the
        // model's canvas has its baseline on its first row and is drawn at its own size). Else the painter's own place
        // (`lineBox`, `wordPlace`). Before the lead's ruling sa160 (4) of Dec 13, 2026 (row O3640) this line reckoned the
        // row unrounded, and the capitals' top below as a part of a row.
        const base = item.caps === true
          ? inkRow(item.rect, high, 0, 1) - (item.lift ?? 0)
          : paint.wordPlace(item.rect, 'left', item.valign, 0, paint.lineBox(line, 1, { ascent: 0, content: line }, { rise: Math.round((face.rise * item.sizePx) / unit), fall: Math.round((face.fall * item.sizePx) / unit), unit }), 1).y;
        // In the file's points: by the ground, which the composer lays at its own box.
        // The capitals' first WHOLE row of ink: the page paints on whole rows, and a row their top only enters is not theirs.
        const top = shade.y + (Math.ceil(base - high) - ground.rect.y) / lay.pxPerUnit;
        const upper = top - foot(pill);
        // The lower gap as the page paints it: from the foot of the cards' own paint, not from their boxes (sa160 (4); `paintFoot`).
        const lower = Math.min(...counts.map((b) => b.y)) - Math.max(...cards.map((card) => foot(card) - paintFoot(card.el)));
        if (Math.abs(upper - lower) > inputs.rule.within_pt) off.push(`${window}, ${h.name}: ${upper.toFixed(2)} pt above, ${lower.toFixed(2)} pt below`);
      }
    }
    expect(asked, 'the hints asked').toBeGreaterThan(0);
    expect(off).toEqual([]);
  });

  // THE LEAD'S RULING sa150 (2) to (4) of Dec 13, 2026, 1:16 AM MT: "THE CARD GETS SHORTER BY ITS PICTURE WELL
  // ALONE ... The letters keep their Text size, no floor is touched, the icon is drawn to the well, the partner
  // icons keep their size"; "NOT FITTING is said only where the well would have to go under 56 pt".
  it('where the frame\'s band eats the gaps the picture well gives and nothing else: a square well between its least and the plan\'s side, the art in it, the partners beside it at one size', () => {
    expect(hands.length).toBeGreaterThan(0);
    const partners = new Set<number>();
    for (const h of hands) {
      const sides = new Set<number>();
      for (const card of cardsOf(h)) {
        const own = card.name.slice('card '.length);
        const well = one(h, `${own} well`);
        const art = one(h, `${own} art`);
        expect(well.w, `${h.name}: ${well.name} is square`).toBe(well.h);
        expect(well.w, `${h.name}: ${well.name} no smaller than its least`).toBeGreaterThanOrEqual(inputs.well.min_pt);
        expect(well.w, `${h.name}: ${well.name} no larger than the plan's side`).toBeLessThanOrEqual(h.f.icon_pt);
        expect(Math.abs(well.x + well.w / HALVES - (card.x + card.w / HALVES)), `${h.name}: ${well.name} in the middle of ${card.name}`).toBeLessThanOrEqual(inputs.rule.within_pt);
        expect(art.x > well.x && right(art) < right(well) && art.y > well.y && foot(art) < foot(well), `${h.name}: ${art.name} inside ${well.name}`).toBe(true);
        sides.add(well.w);
        for (const partner of h.all.filter((b) => b.name.startsWith(`${own} evo `))) {
          expect(partner.x, `${h.name}: ${partner.name} beside ${well.name}`).toBeGreaterThanOrEqual(right(well));
          expect(partner.y >= well.y && foot(partner) <= foot(well), `${h.name}: ${partner.name} no higher and no lower than ${well.name}`).toBe(true);
          partners.add(partner.w).add(partner.h);
        }
      }
      expect([...sides], `${h.name}: one side for every well of the hand`).toHaveLength(1);
      // The well stands smaller only where the hand is tight: there the gaps are the least the guard leaves.
      if ([...sides][0]! < h.f.icon_pt) {
        const tags = h.hand.filter((b) => b.name.startsWith('badge '));
        const rows = h.all.filter((b) => isRow(b.name));
        expect(Math.min(...tags.map((b) => b.y)) - Math.max(...rows.map(foot)), `${h.name}: a smaller well only where the tags stand at the rows' guard`).toBeLessThanOrEqual(inputs.rule.rows_clear_pt + inputs.rule.within_pt);
      }
    }
    expect([...partners], 'the partners\' icons keep one size at every Text size').toHaveLength(1);
  });

  it('four tools at their true boxes, no caption on one (037 rule 5), a count plate on the rim of each that holds charges and Skip\'s plate on their line', () => {
    expect(hands.length).toBeGreaterThan(0);
    for (const h of hands) {
      const tools = toolsOf(h);
      expect(tools.length, `${h.name}: tools`).toBe(inputs.tools.order.length);
      for (const [i, tool] of tools.entries()) {
        expect([tool.w, tool.h], `${h.name}: ${tool.name}`).toEqual([h.f.tool_pt, h.f.tool_pt]);
        expect([tool.el.text_key, tool.el.text, (tool.el.children ?? []).length], `${h.name}: ${tool.name} says nothing at rest`).toEqual([undefined, undefined, 0]);
        expect(tool.y, `${h.name}: ${tool.name} in the row`).toBe(tools[0]!.y);
        if (i > 0) expect(tool.x, `${h.name}: ${tool.name} beside its neighbour`).toBeGreaterThan(right(tools[i - 1]!));
        const was = h.carried.elements.find((el) => el.name === tool.name)!;
        const count = h.hand.find((b) => b.name === `${tool.name} count`);
        const xp = h.hand.find((b) => b.name === `${tool.name} xp`);
        if (was.vars?.['charges'] !== undefined) {
          expect(count, `${h.name}: ${tool.name} count`).toBeDefined();
          expect(count!.el.text, `${h.name}: ${tool.name} count`).toBe(String(was.vars['charges']));
          expect([count!.w, count!.h], `${h.name}: ${tool.name} count`).toEqual([inputs.tools.count_pt, inputs.tools.count_pt]);
          const far = Math.hypot(count!.x + count!.w / 2 - (tool.x + tool.w / 2), count!.y + count!.h / 2 - (tool.y + tool.h / 2));
          expect(Math.abs(far - tool.w / 2), `${h.name}: ${tool.name} count on the rim`).toBeLessThanOrEqual(inputs.rule.within_pt);
          expect(count!.y < tool.y && count!.x + count!.w / 2 > tool.x + tool.w / 2, `${h.name}: ${tool.name} count up and to the right`).toBe(true);
        }
        const number = (was.children ?? []).find((el) => el.vars !== undefined);
        if (number !== undefined) {
          expect([xp?.el.text_key, xp?.el.vars], `${h.name}: ${tool.name} xp`).toEqual([number.text_key, number.vars]);
          expect(Math.abs(xp!.x + xp!.w / 2 - (tool.x + tool.w / 2)), `${h.name}: ${tool.name} xp centred on its circle`).toBeLessThanOrEqual(inputs.rule.within_pt);
        }
        for (const plate of [count, xp].filter((b): b is Box => b !== undefined)) {
          expect(h.hand.filter((b) => b !== plate && b !== tool && / (count|xp)$/.test(b.name) && touch(b, plate)).map((b) => b.name), `${h.name}: on ${plate.name}`).toEqual([]);
        }
      }
    }
  });

  it('the page\'s composer lays each file: every card and every tool a control at its own box in the window', () => {
    expect(hands.length).toBeGreaterThan(0);
    let composed = 0;
    for (const window of WINDOWS) {
      const core = makeCore(window);
      const lay = core.layout();
      for (const h of hands.filter((hand) => hand.family === lay.family)) {
        composed += 1;
        const { controls } = compose(h.file, lay, { overScene: true, words, nameOf, deviceScale: core.window().deviceScale });
        for (const b of [...cardsOf(h), ...toolsOf(h)]) {
          const control = controls.filter((c) => c.name === b.name);
          expect(control.length, `${h.name}: ${b.name} a control`).toBe(1);
          const at = pinnedRect(lay, { x: b.x, y: b.y, width: b.w, height: b.h }, b.el.pin as Pin);
          for (const side of ['x', 'y', 'width', 'height'] as const) expect(Math.abs(control[0]!.drawn[side] - at[side]), `${h.name}: ${b.name} ${side}`).toBeLessThanOrEqual(lay.pxPerUnit * inputs.rule.within_pt);
        }
      }
    }
    expect(composed, 'every laid file composed in a window of its family').toBe(hands.length);
  });
});
