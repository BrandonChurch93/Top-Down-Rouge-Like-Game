// O2616 IN PART, A MEASURE AND NO CURE (the kit's builder's row, a check on his own KIT 134; asked by him on
// Dec 10, 2026, 12:59 PM MT): "the seven card-size pictures of the lands ... where a carried layout or a binder
// lays one (the saved run's card on Main, the Resume panel; where else is UNKNOWN to me by name): in each of the
// four judged windows, at Text 100, 125 and 150, the px each is drawn at against the px it holds, both ways, the
// largest and the least printed, and how it is fitted (cover or contain, how much is cropped). No threshold of
// mine: if one is drawn larger than cut, that is the figure I build on. Land 1's picture is not mine (the pack
// `pictures`, the sheets' builder): name what stands in its place on the same card as a figure beside."
//
// WHAT IS MEASURED, AND ON WHICH TREE. The PLACE is of main: the picture of the saved run's land on the Resume
// card and on the panel of the saved run, an element with a `picture` that the carried files name as the binder
// reads it (src/ui/binders/resume_panel.ts `LAND_PICTURE`, said again in `PLACE`: the binder puts the run's own
// land into that name and moves no box). Every carried file of every screen is walked; where a file holds such a
// place it is composed by the game's composer in its family's judged window at the file's own Text size, and the
// box of what is laid for the picture is the place's px. THE PICTURE of a land is the row `picture.<code>` for
// the land's code of the data: looked for in the menus' pack (public/assets/pictures/pack.json, `sheets[]` by
// `name`) and then in the kit's committed register. PICK (mine, rule 24): that order, which the kit's builder's
// row states of the page (\"the page reads the row ... from the menus' pack first, then from this register\"; the
// reader, src/ui/menu-pictures.ts `rowAddress`, is of the app's builder's line and NOT on this tree).
// THE FIT is the place's own word (`fit`), by the words of the schema (src/ui/layouts/SCHEMA.md, Picture fit:
// `cover` \"fills the box, keeps its shape, crops\", the default; `contain` whole in its box), written again here
// as two lines of arithmetic. PICK (mine): that arithmetic stands for the painter's (src/ui/art-fill.ts, of the
// app's builder's line, not on this tree, not read by this file).
//
// ON THIS TREE (main 57b00891 under my line agent/sample-kit-lifts-133) the site holds the first land's row
// alone (the pack's, the sheets' builder's); the seven of KIT 134 lie on the kit's builder's line and come into
// this measure by themselves where his register lies: no line of this file names them. So nothing is held of
// them here but that a row that IS held is of the px its file is, and the figures are printed for every land
// the tree holds a row of; a land with no row is printed as such.
//
// WHAT IS HELD (green; no threshold and no expected fail: the row asks figures): the place stands in every
// family at every Text size the carried files hold, each with a box and a fit of the schema's two; the first
// land's row is held by the tree; each held row's shipped file is of the row's px; every figure is finite.
// WHAT IS NOT HELD: the look; the built page and its painter; whether the page lays a picture there at all on
// this tree (it lays a plain plate: tests/lands/look/resume-card-land-picture.test.ts, the look sample's line
// title.102); the other places that name a land's picture under other names (counted and printed by screen, not
// measured: the kit's row says of the Land view, the World Map and Mount won that their painting \"is not this
// row\"); windows other than the four judged.
//
// THE BOX THAT STAYS IN VIEW (the kit's builder's next row, Dec 10, 2026, 1:28 PM MT: "By the composer's own
// anchor, the box of each picture that stays in view, in the picture's px (x0, x1 of 494), per window; say
// whether it is the middle or another spot, and where the rule lies (file and line)"). WHERE THE RULE LIES:
// research/round7/compose/SCHEMA.md l.96, "`anchor` | for `cover`: which spot stays in view, as `[fx, fy]` from
// 0 to 1 (default `[0.5, 0.5]`)". This tree's src holds NO rule of it: src/ui/layouts.ts names no `anchor` and
// the composer lays a plain plate (src/ui/compose.ts l.4). STATED, not of this tree and not read by this file:
// the painter of the app's builder's line (src/ui/art-fill.ts l.24 `MIDDLE = 1 / 2` and l.40, his commit
// 28ce04ca, read at his tip 0af803f3) keeps the middle and takes no anchor of the element at all. So the box is
// reckoned here by the schema's words: the place's own `anchor` where its file writes one, else the default,
// the middle (`MIDDLE`, the schema's default said again, not a number of the game). HELD: no place writes an
// `anchor` or a `crop`, so on every card it is the middle. PRINTED: for each window and size of box, the box of
// each size of picture that stays in view, in the picture's own px.
//
// No number of the game is typed: lands, rows, sizes, boxes, windows and Text sizes are read. No file of the
// kit's or of src is touched by this file.
//
// SINCE (row O3965, the sample mapper's own find; Dec 15, 2026): the painter and the reader named above as not on this
// tree lie on it now (src/ui/art-fill.ts, src/ui/menu-pictures.ts), and the painter takes the place's own spot. The two
// lines of arithmetic written again here stood for the painter's by a PICK and were held to it by nothing: the last
// case of this file holds the box that stays in view here to the piece the painter's own sum cuts. This file reads
// that sum and touches nothing of src. NOT HELD still: the order of looking for a land's row against the reader's.
import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sizeOf } from '../../../pipeline/art/ui_kit.mjs';
import { levels } from '../../../src/data/index';
import { each } from '../../../src/ui/bind';
import type { Item } from '../../../src/ui/compose';
import { COMMITTED } from '../../../src/ui/kit-register';
import type { LayoutElement, LayoutFile } from '../../../src/ui/layouts';
import { referenceSize } from '../../../src/ui/window-rule';
import type { Family } from '../../../src/ui/window-rule';
import { composedOf, FAMILIES } from '../../ui/binders/g2-kit';
import { layoutsOf, screenFolders } from '../../ui/fit/walk';

/** The time the walk of every carried file and the composing, twice, of those that hold the place may take, in ms. A test's patience, not a number of the game. */
const WALK_MS = 240_000;
const ROW = 'O2616 (in part; KIT 134)';
/** The place, as the binder of the saved run reads its name (src/ui/binders/resume_panel.ts `LAND_PICTURE`). */
const PLACE = /^(?:tile )?(?:saved run|Resume card) picture, /;
/** A land's picture named under any name: the folder the composing tool cached pictures in, and a land's code (src/ui/layouts/SCHEMA.md, the picture's file). */
const CACHED = 'art/cache/';
/** The menus' pictures of the site and the kit's, as the page reads them, and the head of a picture's row. */
const PICTURES_AT = 'public/assets/pictures/';
const KIT_AT = 'public/assets/ui/';
const NAMED = 'picture.';
/** The schema's two fits; the first is its default. */
const COVER = 'cover';
const CONTAIN = 'contain';
const NONE = 0;
const ONE = 1;
/** The spot of a side that stays in view where a place writes none: the schema's default (research/round7/compose/SCHEMA.md l.96). */
const MIDDLE = ONE / 2;
const here = (path: string): URL => new URL(`../../../${path}`, import.meta.url);

/** The lands of the data that bear a code, in the data's order. */
const LANDS: string[] = levels.flatMap((land) => (land.code !== undefined ? [land.code] : []));

interface Place { screen: string; name: string; family: Family; text: number; el: string; fit: string; anchor: number[] | null; cropped: boolean; width: number; height: number }
interface Held { land: string; from: string; width: number; height: number; file: string }
interface Read { places: Place[]; held: Held[]; lacking: string[]; lost: string[]; elsewhere: Map<string, number> }

/** What the composer lays for one element alone: the items of the file that are not there with that element taken out. */
function laidFor(file: LayoutFile, name: string): Item[] {
  const bare = structuredClone(file.elements).filter((el) => el.name !== name);
  for (const el of each(bare)) if (el.children !== undefined) el.children = el.children.filter((kid) => kid.name !== name);
  const kit = { cut: (part: string): boolean => COMMITTED.parts[part] !== undefined };
  const without = new Map<string, number>();
  for (const item of composedOf(file, bare, kit).items) { const key = JSON.stringify(item); without.set(key, (without.get(key) ?? NONE) + ONE); }
  return composedOf(file, file.elements, kit).items.filter((item) => { const key = JSON.stringify(item); const left = without.get(key) ?? NONE; if (left > NONE) { without.set(key, left - ONE); return false; } return true; });
}

let made: Read | null = null;
function read(): Read {
  if (made !== null) return made;
  const places: Place[] = [];
  const lost: string[] = [];
  const elsewhere = new Map<string, number>();
  const ofALand = (el: LayoutElement): boolean => el.picture !== undefined && el.picture.startsWith(CACHED) && LANDS.some((land) => el.picture!.slice(CACHED.length).startsWith(land));
  for (const held of screenFolders().flatMap((folder) => layoutsOf(folder))) {
    if (!Array.isArray(held.file.elements)) continue;
    for (const el of each(held.file.elements)) {
      if (!ofALand(el)) continue;
      if (!PLACE.test(el.name)) { elsewhere.set(held.screen, (elsewhere.get(held.screen) ?? NONE) + ONE); continue; }
      const laid = laidFor(held.file, el.name);
      const plate = laid[NONE];
      if (laid.length !== ONE || plate === undefined || plate.kind === 'text') { lost.push(`${held.screen}/${held.name}: ${laid.length} things are laid for "${el.name}"`); continue; }
      const rect = plate.rect;
      places.push({ screen: held.screen, name: held.name, family: held.file.shape as Family, text: held.file.text_scale ?? ONE, el: el.name, fit: el.fit ?? COVER, anchor: (el as { anchor?: number[] }).anchor ?? null, cropped: el.crop !== undefined, width: rect.width, height: rect.height });
    }
  }
  // The row of each land: the menus' pack first, then the kit's register; a land neither holds is lacking.
  const pack = JSON.parse(readFileSync(here(`${PICTURES_AT}pack.json`), 'utf8')) as { sheets: { file: string; name: string; width: number; height: number }[] };
  const held: Held[] = [];
  const lacking: string[] = [];
  for (const land of LANDS) {
    const sheet = pack.sheets.find((one) => one.name === `${NAMED}${land}`);
    const part = COMMITTED.parts[`${NAMED}${land}`];
    if (sheet !== undefined) held.push({ land, from: 'the menus\' pack', width: sheet.width, height: sheet.height, file: `${PICTURES_AT}${sheet.file}` });
    else if (part !== undefined) held.push({ land, from: 'the kit\'s register', width: part.size[NONE]!, height: part.size[ONE]!, file: `${KIT_AT}${part.file}` });
    else lacking.push(land);
  }
  made = { places, held, lacking, lost, elsewhere };
  return made;
}

/** How a picture of `pw` by `ph` px is drawn in a box by a fit: the px it is drawn at for each of its own, and the share of it the box cuts away, across and down. */
function drawn(p: Place, pw: number, ph: number): { scale: number; width: number; height: number; across: number; down: number } {
  const [sx, sy] = [p.width / pw, p.height / ph];
  const scale = p.fit === CONTAIN ? Math.min(sx, sy) : Math.max(sx, sy);
  const [width, height] = [pw * scale, ph * scale];
  return { scale, width, height, across: Math.max(NONE, ONE - p.width / width), down: Math.max(NONE, ONE - p.height / height) };
}

/** The box of a picture of `pw` by `ph` px that stays in view in a place, in the picture's own px: what the fit shows of it, about the place's spot or the middle. */
function kept(p: Place, pw: number, ph: number): { x0: number; x1: number; y0: number; y1: number } {
  const d = drawn(p, pw, ph);
  const [wide, high] = [Math.min(pw, p.width / d.scale), Math.min(ph, p.height / d.scale)];
  const [ax, ay] = [p.anchor?.[NONE] ?? MIDDLE, p.anchor?.[ONE] ?? MIDDLE];
  const [x0, y0] = [(pw - wide) * ax, (ph - high) * ay];
  return { x0, x1: x0 + wide, y0, y1: y0 + high };
}

const px = (n: number): string => (Number.isInteger(n) ? String(n) : n.toFixed(1));
const share = (n: number): string => n.toFixed(3);
const pct = (n: number): string => `${(n * 100).toFixed(1)} %`;

describe(`${ROW}: the picture of the saved run's land on its card, the px it is drawn at against the px it holds`, () => {
  it('finds the place in the carried files of every family at every Text size they hold, each with a box and one of the schema\'s two fits', () => {
    const r = read();
    expect(r.lost).toEqual([]);
    expect(r.places.length).toBeGreaterThan(NONE);
    const texts = [...new Set(r.places.map((p) => p.text))];
    for (const family of FAMILIES) for (const text of texts) expect(r.places.some((p) => p.family === family && p.text === text), `the place on the ${family} at Text ${text}`).toBe(true);
    for (const p of r.places) {
      expect([COVER, CONTAIN], `${p.screen}/${p.name}`).toContain(p.fit);
      expect(p.width).toBeGreaterThan(NONE);
      expect(p.height).toBeGreaterThan(NONE);
    }
  }, WALK_MS);

  it('the tree holds the first land\'s row, and each row it holds is of the px its shipped file is', () => {
    const r = read();
    expect(r.held.map((h) => h.land)).toContain(LANDS[NONE]);
    expect(r.held.length + r.lacking.length).toBe(LANDS.length);
    for (const h of r.held) {
      expect(existsSync(here(h.file)), h.file).toBe(true);
      expect(sizeOf(readFileSync(here(h.file)), h.file), h.file).toEqual([h.width, h.height]);
    }
  }, WALK_MS);

  it('prints the figures the row owes: by window and Text size the place\'s least and largest box, and for each picture the tree holds the px it is drawn at there, the share of its own px, and what the fit cuts away', () => {
    const r = read();
    const sizes = new Map<string, Held[]>();
    for (const h of r.held) { const key = `${h.width} x ${h.height}`; sizes.set(key, [...(sizes.get(key) ?? []), h]); }
    const fits = [...new Set(r.places.map((p) => p.fit))];
    const lines: string[] = [
      `the place: ${r.places.length} elements in the carried files of ${[...new Set(r.places.map((p) => p.screen))].join(', ')}; fitted by ${fits.join(', ')}`,
      `the pictures this tree holds: ${[...sizes].map(([key, hs]) => `${hs.map((h) => h.land).join(', ')} at ${key} px (${[...new Set(hs.map((h) => h.from))].join(', ')})`).join('; ')}; lands with no row here: ${r.lacking.length === NONE ? 'none' : r.lacking.join(', ')}`,
      `other places that name a land's picture under another name, NOT measured (elements by screen): ${[...r.elsewhere].map(([screen, n]) => `${screen} ${n}`).join(', ')}`,
    ];
    let over = NONE;
    for (const family of FAMILIES) {
      const ref = referenceSize(family);
      for (const text of [...new Set(r.places.map((p) => p.text))].sort((a, b) => a - b)) {
        const mine = r.places.filter((p) => p.family === family && p.text === text).sort((a, b) => a.width * a.height - b.width * b.height);
        if (mine.length === NONE) continue;
        const [least, most] = [mine[NONE]!, mine[mine.length - ONE]!];
        lines.push(`${family}, ${ref.width * ref.pxPerPt} x ${ref.height * ref.pxPerPt} px, Text ${Math.round(text * 100)}: ${mine.length} places, sizes of its box: ${new Set(mine.map((p) => `${p.width} x ${p.height}`)).size}; the least ${px(least.width)} x ${px(least.height)} px (${least.screen}/${least.name}), the largest ${px(most.width)} x ${px(most.height)} px (${most.screen}/${most.name})`);
        for (const [key, hs] of sizes) {
          const all = mine.map((p) => ({ p, d: drawn(p, hs[NONE]!.width, hs[NONE]!.height) })).sort((a, b) => a.d.scale - b.d.scale);
          const [lo, hi] = [all[NONE]!, all[all.length - ONE]!];
          const larger = all.filter((one) => one.d.scale > ONE).length;
          over += larger;
          for (const one of all) expect(Number.isFinite(one.d.scale) && one.d.scale > NONE).toBe(true);
          lines.push(`  ${hs.map((h) => h.land).join(', ')} (${key} px): drawn at the most ${px(hi.d.width)} x ${px(hi.d.height)} px, ${share(hi.d.scale)} of its own px, cut away ${pct(hi.d.across)} across and ${pct(hi.d.down)} down; at the least ${px(lo.d.width)} x ${px(lo.d.height)} px, ${share(lo.d.scale)}, cut away ${pct(lo.d.across)} across and ${pct(lo.d.down)} down; drawn larger than it holds in ${larger} of the ${all.length} places`);
        }
      }
    }
    console.log(`${ROW}, MEASURED (the px of each family's judged window; ${over} drawings larger than the picture holds, counted over every picture size, window and Text size):\n${lines.join('\n')}`);
    expect(r.held.length).toBeGreaterThan(NONE);
  }, WALK_MS);

  it('no place writes a spot to keep in view or a crop, so the schema\'s default stands, the middle; prints for each window and size of box the box of each size of picture that stays in view, in the picture\'s own px', () => {
    const r = read();
    expect(r.places.filter((p) => p.anchor !== null).map((p) => `${p.screen}/${p.name}`)).toEqual([]);
    expect(r.places.filter((p) => p.cropped).map((p) => `${p.screen}/${p.name}`)).toEqual([]);
    const sizes = new Map<string, Held>();
    for (const h of r.held) if (!sizes.has(`${h.width} x ${h.height}`)) sizes.set(`${h.width} x ${h.height}`, h);
    const lines: string[] = [];
    for (const family of FAMILIES) {
      const ref = referenceSize(family);
      const boxes = new Map<string, Place[]>();
      for (const p of r.places.filter((one) => one.family === family)) { const key = `${px(p.width)} x ${px(p.height)}`; boxes.set(key, [...(boxes.get(key) ?? []), p]); }
      lines.push(`${family}, ${ref.width * ref.pxPerPt} x ${ref.height * ref.pxPerPt} px:`);
      for (const [box, ps] of boxes) {
        const where = [...new Set(ps.map((p) => p.screen))].join(', ');
        const texts = [...new Set(ps.map((p) => Math.round(p.text * 100)))].sort((a, b) => a - b).join(', ');
        const said = [...sizes].map(([key, h]) => {
          const k = kept(ps[NONE]!, h.width, h.height);
          for (const edge of [k.x0, k.x1, k.y0, k.y1]) expect(Number.isFinite(edge)).toBe(true);
          expect(k.x0).toBeGreaterThanOrEqual(NONE);
          expect(k.x1).toBeLessThanOrEqual(h.width);
          return `of a ${key}: x ${px(k.x0)} to ${px(k.x1)}, y ${px(k.y0)} to ${px(k.y1)} (${px(k.x1 - k.x0)} x ${px(k.y1 - k.y0)} px of it; ${px(k.x0)} px left out at the left, ${px(h.width - k.x1)} at the right)`;
        });
        lines.push(`  box ${box} px (${ps.length} places: ${where}; Text ${texts}): ${said.join(' | ')}`);
      }
    }
    console.log(`${ROW}, THE BOX THAT STAYS IN VIEW, MEASURED (the spot kept: the middle on all ${r.places.length} places, by the schema's default; ${r.places.filter((p) => p.anchor !== null).length} places write a spot of their own):\n${lines.join('\n')}`);
  }, WALK_MS);

  it('the box that stays in view by this file\'s own arithmetic is the piece the painter\'s own sum cuts, at every place for every picture the tree holds (row O3965)', async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    interface Box { x: number; y: number; width: number; height: number }
    type Sum = { cut: Box };
    const painter = (await import('../../../src/ui/art-fill')) as unknown as { fillOf: (box: Box, file: Held, anchor?: readonly number[]) => Sum; wholeOf: (box: Box, file: Held) => Sum };
    const r = read();
    let asked = NONE;
    for (const p of r.places) {
      for (const h of r.held) {
        const box: Box = { x: NONE, y: NONE, width: p.width, height: p.height };
        const cut = p.fit === CONTAIN ? painter.wholeOf(box, h).cut : painter.fillOf(box, h, p.anchor ?? undefined).cut;
        const k = kept(p, h.width, h.height);
        // THE ASK (row O3965): the four edges of the piece, the painter's against this file's own.
        for (const [his, mine] of [[cut.x, k.x0], [cut.x + cut.width, k.x1], [cut.y, k.y0], [cut.y + cut.height, k.y1]] as [number, number][]) expect(his, `${p.screen}/${p.name}, picture.${h.land} of ${h.width} x ${h.height} px in a box of ${p.width} x ${p.height} px: an edge of the painter's piece against this file's ${px(mine)}`).toBeCloseTo(mine);
        asked += ONE;
      }
    }
    // The premise of the ask above: it was asked at all (a place and a picture were there to ask it of).
    expect(asked).toBeGreaterThan(NONE);
  }, WALK_MS);
});
