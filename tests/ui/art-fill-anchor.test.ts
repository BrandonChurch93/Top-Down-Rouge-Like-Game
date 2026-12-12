// THE SPOT OF A PICTURE THAT STAYS IN VIEW WHERE IT FILLS ITS BOX (work/OWED.md row O2806: "`fillOf` of
// `src/ui/art-fill.ts` keeps the middle of a picture that covers its box and reads no anchor of the element: the
// composed Bestiary names an anchor on its foe tiles ... OWED: the anchor is read, or it is ruled dead"; the
// screens' app builder's lot of Dec 10, 2026, 5:18 PM MT: "O2806 (`fillOf` of src/ui/art-fill.ts reads no anchor
// of the element: the Bestiary's foe tiles are cut about their middle)").
//
// THE RULE (research/round7/compose/SCHEMA.md l.96: "`anchor` | for `cover`: which spot stays in view, as
// `[fx, fy]` from 0 to 1 (default `[0.5, 0.5]`)"; the planning's own composer, research/round7/compose/compose.py
// l.1168: "sx = sy = max(w / cw, h / ch); a = el.get('anchor', (0.5, 0.5)); dx, dy = (cw * sx - w) * a[0],
// (ch * sy - h) * a[1]"): of what does not fit the box, the share `fx` is left out at the left and the share
// `fy` at the top. The middle is the default and the rule of tests/ui/menu-pictures-fill.test.ts stands.
//
// Held here, with no composer and no page: (1) what the carried files say of it, read; (2) `fillOf` by the rule,
// for every anchor a carried file names and the ends of the schema's range; (3) the ONE answer the composer asks
// (src/ui/item-art.ts `artLaid`) carries the element's anchor where the picture fills its box and the element
// names one, and is as before where it names none; (4) the ONE thing the painter makes (`artSprite`) with it;
// (5) MEASURED and printed, not judged: at the places that name an anchor today, how far the piece shown moves
// by it for the pictures the site holds, and whether any picture is told there.
// NOT HELD HERE: the painter's own call (src/ui/paint.ts `art`, the screens' app builder's file) handing the
// anchor on; a page; a look. Every anchor, id and size is read; the boxes of the test's own are named so.
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { LayoutElement } from '../../src/ui/layouts';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';
import type { Held } from './fit/walk';

/** This file's own limit, in ms: it reads every carried file (a number of the test's patience, none of the game's). */
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = process.cwd();
const PACK = 'public/assets/pictures/pack.json';
const WHOLE_ROW = 'picture.';
const PICTURED = /^art\/cache\/(.+?)(?:_\d+)?\.webp$/;
/** The two fits (research/round7/compose/SCHEMA.md l.95). */
const FILLS = 'cover';
const WHOLE = 'contain';
/** The schema's default spot and the two ends of its range (SCHEMA.md l.96: "from 0 to 1 (default `[0.5, 0.5]`)"). */
const MIDDLE = 1 / 2;
const ENDS: Spot[] = [[0, 0], [1, 1], [0, 1], [1, 0]];
/** How near two numbers of px stand to be called the same (decimal places): the test's own. */
const NEAR = 6;
/** The Land view's ground, by the name the carried files give it (src/ui/menu-pictures.ts `GROUND`): a place `artLaid` answers a filling picture for. */
const GROUND = { screen: 'land_view', name: 'backdrop (painted art)' };

type Spot = [number, number];
interface Size { width: number; height: number }
interface Box extends Size { x: number; y: number }
interface Sheet { file: string; name: string; width: number; height: number }
type Anchored = LayoutElement & { anchor?: unknown };
const sheets = (JSON.parse(readFileSync(resolve(ROOT, PACK), 'utf8')) as { sheets: Sheet[] }).sheets;
const isSpot = (a: unknown): a is Spot => Array.isArray(a) && a.length === 2 && a.every((n) => typeof n === 'number' && n >= 0 && n <= 1);

/** Every carried file, read once, with every element of it that names an anchor. */
interface Seen { held: Held; id: string; anchored: Anchored[]; ground: LayoutElement | undefined }
let seen: Seen[] | null = null;
function walk(): Seen[] {
  seen ??= screenFolders().flatMap(layoutsOf).map((held) => {
    const all = everyElement(held.file);
    return {
      held, id: held.file.screen_id,
      anchored: all.map(({ el }) => el as Anchored).filter((el) => el.anchor !== undefined),
      ground: held.screen === GROUND.screen ? all.find(({ el, outer }) => outer.length === 0 && el.name === GROUND.name)?.el : undefined,
    };
  });
  return seen;
}
/** Every anchor a carried file names, each once. */
const carried = (): Spot[] => [...new Map(walk().flatMap(({ anchored }) => anchored.map((el) => el.anchor as Spot)).map((a): [string, Spot] => [a.join(' '), a])).values()];
/** The picture of the site a place names, by the menus' pack: its size, or none where the pack holds no such row. */
const sheetOf = (el: LayoutElement): Sheet | undefined => { const id = PICTURED.exec(el.picture ?? '')?.[1]; return sheets.find((one) => one.name === WHOLE_ROW + id); };

type Fill = { cut: Box; drawn: Box };
let fillOf: (box: Box, file: Size, anchor?: readonly number[]) => Fill;
let artLaid: (el: Anchored, screen?: string) => { address: string; fit: string; anchor?: readonly number[] } | null;
beforeAll(async () => {
  // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
  if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
  ({ fillOf } = (await import('../../src/ui/art-fill')) as unknown as { fillOf: typeof fillOf });
  ({ artLaid } = (await import('../../src/ui/item-art')) as unknown as { artLaid: typeof artLaid });
});

/** A file of the test's own and boxes of other shapes than it: narrower, flatter, the same shape, each larger and smaller than the file. */
const FILE: Size = { width: sheets[0]!.width, height: sheets[0]!.height };
const BOXES: Box[] = [
  { x: 3, y: 5, width: FILE.width / 2, height: FILE.height }, { x: -7, y: 11, width: FILE.width, height: FILE.height / 2 },
  { x: 0, y: 0, width: FILE.width, height: FILE.height * 3 }, { x: 1, y: 2, width: FILE.width * 3, height: FILE.height },
  { x: 0, y: 0, width: FILE.width / 4, height: FILE.height / 4 },
];

describe('what the carried files say of the spot that stays in view', () => {
  it('every anchor a carried file names is a spot of the schema, on a picture that fills its box; the places are printed', () => {
    const counts: Record<string, number> = {};
    for (const file of walk()) {
      for (const el of file.anchored) {
        const who = `${file.held.screen}/${file.held.name} ${el.name}`;
        expect(isSpot(el.anchor), `${who}: ${JSON.stringify(el.anchor)}`).toBe(true);
        expect(el.picture, who).toBeDefined();
        expect(el.fit ?? FILLS, who).toBe(FILLS);
        counts[file.held.screen] = (counts[file.held.screen] ?? 0) + 1;
      }
    }
    expect(Object.keys(counts).length).toBeGreaterThan(0);
    console.log(`art-fill-anchor: an anchor is named at: ${tally(counts)}; the spots: ${carried().map((a) => `[${a.join(', ')}]`).join(' ')}`);
  });
});

describe('a picture that fills its box keeps the element\'s spot in view (O2806)', () => {
  it('of what does not fit, the spot\'s share is left out at the left and at the top; the box is covered, the shape kept, the piece inside its file', () => {
    for (const anchor of [...carried(), ...ENDS]) {
      for (const box of BOXES) {
        const { cut, drawn } = fillOf(box, FILE, anchor);
        const who = `anchor [${anchor.join(', ')}], box ${box.width} x ${box.height}`;
        expect(drawn, who).toEqual(box);
        expect(cut.width / cut.height, who).toBeCloseTo(box.width / box.height, NEAR);
        expect(cut.x, who).toBeCloseTo((FILE.width - cut.width) * anchor[0], NEAR);
        expect(cut.y, who).toBeCloseTo((FILE.height - cut.height) * anchor[1], NEAR);
        expect(cut.x, who).toBeGreaterThanOrEqual(0);
        expect(cut.y, who).toBeGreaterThanOrEqual(0);
        expect(cut.x + cut.width, who).toBeLessThanOrEqual(FILE.width + 10 ** -NEAR);
        expect(cut.y + cut.height, who).toBeLessThanOrEqual(FILE.height + 10 ** -NEAR);
      }
    }
  });

  it('a spot off the middle moves the piece shown off the middle, down the side that does not fit, and not along the side that does', () => {
    const off = carried().filter((a) => a[0] !== MIDDLE || a[1] !== MIDDLE);
    expect(off.length, 'no carried file names a spot off the middle').toBeGreaterThan(0);
    for (const anchor of off) {
      for (const box of BOXES) {
        const mid = fillOf(box, FILE).cut;
        const cut = fillOf(box, FILE, anchor).cut;
        const who = `anchor [${anchor.join(', ')}], box ${box.width} x ${box.height}`;
        expect(cut.x - mid.x, who).toBeCloseTo((FILE.width - cut.width) * (anchor[0] - MIDDLE), NEAR);
        expect(cut.y - mid.y, who).toBeCloseTo((FILE.height - cut.height) * (anchor[1] - MIDDLE), NEAR);
      }
    }
    // The first box is narrower in shape than the file and the second flatter: one side of each does not fit.
    const [narrow, flat] = [BOXES[0]!, BOXES[1]!];
    for (const anchor of off) {
      if (anchor[0] !== MIDDLE) expect(fillOf(narrow, FILE, anchor).cut.x, `[${anchor.join(', ')}] across`).not.toBeCloseTo(fillOf(narrow, FILE).cut.x, NEAR);
      if (anchor[1] !== MIDDLE) expect(fillOf(flat, FILE, anchor).cut.y, `[${anchor.join(', ')}] down`).not.toBeCloseTo(fillOf(flat, FILE).cut.y, NEAR);
    }
  });

  it('with no spot named, with the middle named, and with a word that is no spot of the schema, the middle stays in view, as before', () => {
    for (const box of BOXES) {
      const mid = fillOf(box, FILE);
      expect(mid.cut.x + mid.cut.width / 2).toBeCloseTo(FILE.width / 2, NEAR);
      expect(mid.cut.y + mid.cut.height / 2).toBeCloseTo(FILE.height / 2, NEAR);
      expect(fillOf(box, FILE, [MIDDLE, MIDDLE])).toEqual(mid);
      for (const none of [[], [MIDDLE], [Number.NaN, MIDDLE], [-1, 2], [MIDDLE, MIDDLE, MIDDLE]]) expect(fillOf(box, FILE, none), JSON.stringify(none)).toEqual(mid);
    }
  });
});

describe('the one answer the composer asks carries the spot', () => {
  it('a picture that fills its box is told with the element\'s anchor where the element names one, and as before where it names none; a picture laid whole is told none', () => {
    const one = walk().find(({ ground }) => ground !== undefined);
    expect(one, 'no carried file of the Land view names its ground').toBeDefined();
    const ground = one!.ground!;
    const plain = artLaid(ground, one!.id);
    expect(plain, one!.held.name).not.toBeNull();
    expect(plain!.fit).toBe(FILLS);
    // As before: an element that names no anchor is told the address and the fit and nothing more.
    expect(Object.keys(plain!).sort()).toEqual(['address', 'fit']);
    for (const anchor of carried()) {
      const told = artLaid({ ...ground, anchor }, one!.id);
      expect(told, `[${anchor.join(', ')}]`).toEqual({ ...plain, anchor });
    }
    // A word that is no spot of the schema is not handed on.
    for (const none of ['top', [MIDDLE], [MIDDLE, 2], null]) expect(artLaid({ ...ground, anchor: none }, one!.id), JSON.stringify(none)).toEqual(plain);
    // Laid whole (SCHEMA.md l.96: "for `cover`"): no spot.
    const whole = artLaid({ ...ground, fit: WHOLE, anchor: carried()[0] }, one!.id);
    if (whole !== null) expect(Object.keys(whole).sort()).toEqual(['address', 'fit']);
  });
});

describe('the one thing the painter makes of it', () => {
  it('the painter\'s picture, filling its box with a spot: it stands on its box and shows the piece the rule names; with none it is the middle\'s', async () => {
    const pixi = await import('pixi.js');
    const { artSprite } = (await import('../../src/ui/art-fill')) as unknown as { artSprite: (texture: InstanceType<typeof pixi.Texture>, box: Box, fills: boolean, anchor?: readonly number[]) => InstanceType<typeof pixi.Sprite> };
    const texture = new pixi.Texture({ source: new pixi.TextureSource({ width: FILE.width, height: FILE.height }) });
    const frameOf = (sprite: InstanceType<typeof pixi.Sprite>): Box => { const f = sprite.texture.frame; return { x: f.x, y: f.y, width: f.width, height: f.height }; };
    for (const anchor of [...carried(), ...ENDS]) {
      for (const box of BOXES) {
        const drawn = artSprite(texture, box, true, anchor);
        expect({ x: drawn.x, y: drawn.y }).toEqual({ x: box.x, y: box.y });
        expect(drawn.width).toBeCloseTo(box.width, NEAR);
        expect(drawn.height).toBeCloseTo(box.height, NEAR);
        expect(frameOf(drawn), `[${anchor.join(', ')}]`).toEqual(fillOf(box, FILE, anchor).cut);
        expect(frameOf(artSprite(texture, box, true))).toEqual(fillOf(box, FILE).cut);
        // Laid whole, a spot changes nothing: the whole file.
        expect(artSprite(texture, box, false, anchor).texture).toBe(texture);
      }
    }
  });
});

describe('MEASURED, not judged: the places that name an anchor today', () => {
  it('for each such place whose picture the menus\' pack holds: how far the piece shown moves by its anchor, in px of the file; and whether a picture is told there', () => {
    let held = 0;
    let lacking = 0;
    let told = 0;
    let far = 0;
    const lacked = new Set<string>();
    for (const file of walk()) {
      for (const el of file.anchored) {
        if (artLaid(el, file.id) !== null) told += 1;
        const sheet = sheetOf(el);
        const [, , width, height] = el.box ?? [];
        if (sheet === undefined || !(width! > 0) || !(height! > 0)) { lacking += 1; lacked.add(el.picture ?? ''); continue; }
        const box = { x: 0, y: 0, width: width!, height: height! };
        const mid = fillOf(box, sheet).cut;
        const cut = fillOf(box, sheet, el.anchor as Spot).cut;
        far = Math.max(far, Math.abs(cut.x - mid.x), Math.abs(cut.y - mid.y));
        held += 1;
      }
    }
    expect(held + lacking).toBeGreaterThan(0);
    console.log(`art-fill-anchor: places with an anchor: ${held + lacking}; their picture in the menus' pack: ${held}, the farthest the piece moves by the anchor ${far.toFixed(2)} px of the file; not in the pack: ${lacking} (${[...lacked].sort().join(', ')}); a picture told there by artLaid today: ${told}`);
  });
});
