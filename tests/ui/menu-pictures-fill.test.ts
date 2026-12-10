// THE PICTURES OF THE MENUS THAT FILL THEIR BOX, AT THE SEAM (work/OWED.md rows O1503, O1598, and what the first
// head left of O1502; the screens' app builder's brief of Dec 10, 2026, 2:04 AM MT: "SECOND HEAD (O1503, O1598,
// the picture that fills its box)"; his word of 2:51 AM MT: "if your lines can live whole in menu-pictures.ts
// and item-art.ts with ONE call each in compose.ts and paint.ts, say the two call lines by mail and I lay them
// myself").
//
// SEEN in the carried files: the Land view names as its first thing `backdrop (painted art)` with the land's
// picture and no `fit` (research/round7/compose/SCHEMA.md l.95: "`cover` (default: fills the box, keeps its
// shape, crops)"); the Resume card and the panel of the saved run name the land's picture with `fit: cover`;
// the Loadout's rider tile and its nine mount tiles name a picture with `fit: cover` and a `crop`; the Stable's
// large well names `mount art <id>` whole, as the screen of the mount won names its own figure. The composer
// lays no picture that fills its box, so these stand bare: the lane on grey fog over black (O1503), the card's
// picture an empty dark square (O1598).
//
// Held here, with no composer and no page: the ONE answer the composer is to ask (src/ui/item-art.ts `artLaid`)
// at each such place of every carried file, with the fit the layout asks; that it changes nothing at any other
// place; and the ONE thing the painter is to make of it (src/ui/art-fill.ts `artSprite`): a picture that fills
// its box, its shape kept, the middle in view, and a picture laid whole as before.
// The composed screens are held by tests/ui/menu-pictures-laid.test.ts once the two calls are laid.
// Every id is read (the layouts' own pictures, the packs' own rows, the data's mounts); none is typed.
// NOT HELD HERE: a look. Working looks until the look sample is approved.
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { dataTableIds } from '../../src/data/index';
import { artSize } from '../../src/ui/art-size';
import { artAddress } from '../../src/ui/item-art';
import { addressOf } from '../../src/ui/kit-register';
import type { LayoutElement } from '../../src/ui/layouts';
import { referenceSize } from '../../src/ui/window-rule';
import type { Family } from '../../src/ui/window-rule';
import { everyElement, layoutsOf, screenFolders, tally } from './fit/walk';
import type { Held } from './fit/walk';

/** This file's own limit, in ms: it reads every carried file (a number of the test's patience, none of the game's). */
const LIMIT_MS = 240_000;
vi.setConfig({ testTimeout: LIMIT_MS });

const ROOT = process.cwd();
const SITE = 'public';
const PICTURES_AT = 'assets/pictures/';
const REGISTER = 'public/assets/ui/kit/register.json';
const WHOLE_ROW = 'picture.';
const CUT_ROW = 'portrait.';
const PICTURED = /^art\/cache\/(.+?)(?:_\d+)?\.webp$/;
/** The two fits (research/round7/compose/SCHEMA.md l.95): a picture that fills its box, the default, and one laid whole. */
const FILLS = 'cover';
const WHOLE = 'contain';
/** How near two numbers of px stand to be called the same (decimal places): the test's own. */
const NEAR = 6;

/** The places, by the names the carried files give them (READ on the files; the citations stand in src/ui/menu-pictures.ts). */
const GROUND = 'backdrop (painted art)';
const CARD = /^(?:saved run|Resume card) picture, /;
const WELL = 'mount art ';
/** The ground of Mount won, by its screen's folder and the head of the name its carried files give it. */
const WON = { screen: 'mount_won', ground: 'scene: land painting ' };
const FIRST = (name: string): boolean => name === 'preview rider, mount and weapon' || name.startsWith('knight marker') || name.startsWith('tile ');

interface Sheet { file: string; name: string; width: number; height: number }
interface Row { file?: string; awaited_by?: string[] }
const sheets = (JSON.parse(readFileSync(resolve(ROOT, SITE, PICTURES_AT, 'pack.json'), 'utf8')) as { sheets: Sheet[] }).sheets;
const register = JSON.parse(readFileSync(resolve(ROOT, REGISTER), 'utf8')) as { parts: Record<string, Row>; screens: string[]; over_screens: string[] };
function rowAddress(name: string): string | undefined {
  const sheet = sheets.find((one) => one.name === name);
  if (sheet !== undefined) return PICTURES_AT + sheet.file;
  const row = register.parts[name];
  return row?.file === undefined ? undefined : addressOf(row.file);
}
const MENU_ADDRESSES = new Map<string, string>([
  ...sheets.map((one): [string, string] => [PICTURES_AT + one.file, one.name]),
  ...Object.entries(register.parts).flatMap(([name, row]): [string, string][] => ((name.startsWith(WHOLE_ROW) || name.startsWith(CUT_ROW)) && row.file !== undefined ? [[addressOf(row.file), name]] : [])),
]);

type Laid = { address: string; fit: string } | null;
let artLaid: (el: LayoutElement, screen?: string) => Laid;
beforeAll(async () => {
  ({ artLaid } = (await import('../../src/ui/item-art')) as unknown as { artLaid: typeof artLaid });
});

/** Every carried file, read once, with every element of it that names a picture and is no part of the kit. */
interface Seen { held: Held; id: string; pictures: { el: LayoutElement; top: boolean }[] }
let seen: Seen[] | null = null;
function walk(): Seen[] {
  seen ??= screenFolders().flatMap(layoutsOf).map((held) => ({
    held, id: held.file.screen_id,
    pictures: everyElement(held.file).filter(({ el }) => el.picture !== undefined && el.part === undefined).map(({ el, outer }) => ({ el, top: outer.length === 0 })),
  }));
  return seen;
}
const of = (screen: string): Seen[] => walk().filter(({ held }) => held.screen === screen);
const rowOf = (el: LayoutElement): string | undefined => { const id = PICTURED.exec(el.picture ?? '')?.[1]; return id === undefined ? undefined : (el.crop === undefined ? WHOLE_ROW : CUT_ROW) + id; };
const fitOf = (el: LayoutElement): string => el.fit ?? FILLS;

describe('the one answer the composer asks for a picture of the menus that fills its box', () => {
  it('the Land view\'s ground is its land\'s picture of the menus\' pack, filling its box, in every carried file; with no screen told, and on the screen of the mount won, it is none (O1503)', () => {
    const files = of('land_view');
    expect(files.length).toBeGreaterThan(0);
    for (const one of files) {
      const ground = one.pictures.filter(({ el, top }) => top && el.name === GROUND);
      expect(ground.length, one.held.name).toBe(1);
      const el = ground[0]!.el;
      expect(fitOf(el), one.held.name).toBe(FILLS);
      const address = rowAddress(rowOf(el)!);
      expect(address, `${one.held.name}: the menus' pack holds no ${rowOf(el)}`).toBeDefined();
      expect(address!.startsWith(PICTURES_AT)).toBe(true);
      expect(artLaid(el, one.id), one.held.name).toEqual({ address, fit: FILLS });
      expect(artLaid(el), `${one.held.name}: no screen told`).toBeNull();
    }
    // The same name on any other screen is told none (the screen of the mount won lays it over its own stand-in).
    const others = walk().filter(({ held }) => held.screen !== 'land_view').flatMap((one) => one.pictures.filter(({ el }) => el.name === GROUND).map(({ el }) => ({ one, el })));
    expect(others.length).toBeGreaterThan(0);
    for (const { one, el } of others) expect(artLaid(el, one.id), `${one.held.screen}/${one.held.name}`).toBeNull();
    console.log(`menu-pictures-fill: the Land view's ground answered in ${files.length} files; the same name told none on: ${[...new Set(others.map(({ one }) => one.held.screen))].join(', ')}`);
  });

  it('the saved run\'s land on the Resume card and on its panel is the land\'s picture, filling its box, wherever a carried file lays it; a land no pack holds is none, and its row is told by name (O1598)', async () => {
    const counts: Record<string, number> = {};
    let one: LayoutElement | null = null;
    for (const file of walk()) {
      for (const { el } of file.pictures.filter(({ el }) => CARD.test(el.name))) {
        expect(el.crop, `${file.held.screen}/${file.held.name} ${el.name}`).toBeUndefined();
        expect(fitOf(el)).toBe(FILLS);
        const address = rowAddress(rowOf(el)!);
        expect(address, `${file.held.screen}/${file.held.name}: the menus' pack holds no ${rowOf(el)}`).toBeDefined();
        expect(artLaid(el, file.id), `${file.held.screen}/${file.held.name} ${el.name}`).toEqual({ address, fit: FILLS });
        counts[file.held.screen] = (counts[file.held.screen] ?? 0) + 1;
        one = el;
      }
    }
    expect(Object.keys(counts).length).toBeGreaterThan(0);
    // No screen of a ride lays it (the register's own list).
    for (const screen of Object.keys(counts)) expect(register.screens, screen).not.toContain(screen);
    // A land the pack does not hold. The lacking row is MADE here, not looked for in the tree (the kit's builder's word of
    // Dec 10, 2026, 9:02 AM MT: the kit comes to hold every land a carried file names, so none is found lacking there):
    // a register with no row at all and no sheet of the menus' pack, handed to the one reader (as
    // tests/ui/menu-pictures.test.ts does with a register for a tile).
    const { menuPicture } = await import('../../src/ui/menu-pictures');
    const without = { version: 1, fonts: {}, parts: {} };
    expect(menuPicture(one!)).toEqual({ row: rowOf(one!), address: rowAddress(rowOf(one!)!) });
    expect(menuPicture(one!, without, [])).toEqual({ row: rowOf(one!), address: null });
    console.log(`menu-pictures-fill: the saved run's land answered: ${tally(counts)}; lacking, told by name: ${rowOf(one!)}`);
  });

  it('the Loadout\'s rider tile and each mount\'s tile are the portrait\'s file of the kit, filling its box (O1502, the Loadout\'s half)', () => {
    const rows = new Set<string>();
    let told = 0;
    for (const file of of('loadout')) {
      for (const { el } of file.pictures.filter(({ el }) => el.crop !== undefined)) {
        const row = rowOf(el)!;
        expect(fitOf(el), `${file.held.name} ${el.name}`).toBe(FILLS);
        expect(rowAddress(row), `${file.held.name} ${el.name}: the kit holds no ${row}`).toBeDefined();
        expect(artLaid(el, file.id), `${file.held.name} ${el.name}`).toEqual({ address: rowAddress(row), fit: FILLS });
        rows.add(row);
        told += 1;
      }
    }
    expect([...rows].sort()).toEqual(Object.keys(register.parts).filter((name) => name.startsWith(CUT_ROW)).sort());
    for (const id of dataTableIds('mounts')) expect(rows.has(CUT_ROW + id), id).toBe(true);
    console.log(`menu-pictures-fill: the Loadout's cut tiles: ${rows.size} rows, ${told} answered`);
  });

  it('the Stable\'s large well is its mount\'s picture whole, and the figure the screen of the mount won names the same is none (O1502)', () => {
    let told = 0;
    const rows = new Set<string>();
    for (const file of of('stable')) {
      for (const { el } of file.pictures.filter(({ el }) => el.name.startsWith(WELL) && rowAddress(rowOf(el) ?? '') !== undefined)) {
        expect(fitOf(el), `${file.held.name} ${el.name}`).toBe(WHOLE);
        expect(artLaid(el, file.id), `${file.held.name} ${el.name}`).toEqual({ address: rowAddress(rowOf(el)!), fit: WHOLE });
        expect(artLaid(el), `${file.held.name} ${el.name}: no screen told`).toBeNull();
        expect(register.parts[rowOf(el)!]?.awaited_by, rowOf(el)).toContain(file.held.screen);
        rows.add(rowOf(el)!);
        told += 1;
      }
    }
    expect(told).toBeGreaterThan(0);
    const others = walk().filter(({ held }) => held.screen !== 'stable').flatMap((one) => one.pictures.filter(({ el }) => el.name.startsWith(WELL)).map(({ el }) => ({ one, el })));
    expect(others.length).toBeGreaterThan(0);
    for (const { one, el } of others) {
      expect(register.over_screens, one.held.screen).toContain(one.held.screen);
      expect(artLaid(el, one.id), `${one.held.screen}/${one.held.name} ${el.name}`).toBeNull();
    }
    console.log(`menu-pictures-fill: the Stable's well answered ${told} times, ${rows.size} rows; the same name told none on: ${[...new Set(others.map(({ one }) => one.held.screen))].join(', ')}`);
  });

  it('nothing else is changed: a picture laid whole is what `artAddress` answered, no other place is told a picture that fills its box, every address is a file of the site, and a row of the kit is told on no screen but those its row says await it', () => {
    let whole = 0;
    let fills = 0;
    for (const file of walk()) {
      const who = `${file.held.screen}/${file.held.name}`;
      for (const { el, top } of file.pictures) {
        const laid = artLaid(el, file.id);
        const fit = fitOf(el);
        if (fit !== WHOLE && fit !== FILLS) { expect(laid, `${who} ${el.name}: ${fit}`).toBeNull(); continue; }
        if (laid === null) continue;
        expect(laid.fit, `${who} ${el.name}`).toBe(fit);
        expect(existsSync(resolve(ROOT, SITE, laid.address)), laid.address).toBe(true);
        const row = MENU_ADDRESSES.get(laid.address);
        const awaited = row === undefined ? undefined : register.parts[row]?.awaited_by;
        if (awaited !== undefined) expect(awaited, `${who} ${el.name}: ${row}`).toContain(file.held.screen);
        if (row !== undefined) expect(register.screens, `${who} ${el.name}: a picture of the menus on a ride's screen`).not.toContain(file.held.screen);
        if (fit === WHOLE) {
          // As the first head answered it, but for the Stable's well, which the screen makes known.
          if (!(el.name.startsWith(WELL) && row !== undefined)) expect(laid.address, `${who} ${el.name}`).toBe(artAddress(el));
          whole += 1;
        } else {
          // A picture that fills its box is one of the menus', at one of the places.
          expect(row, `${who} ${el.name}: ${laid.address} is no picture of the menus`).toBeDefined();
          // The ground of Mount won is one of the places too: its land's picture (O2591, the land's half; the lead's ruling of Dec 10, 2026, 10:44 AM MT).
          expect(el.crop !== undefined || CARD.test(el.name) || FIRST(el.name) || (top && el.name === GROUND) || (top && file.held.screen === WON.screen && el.name.startsWith(WON.ground)), `${who} ${el.name}`).toBe(true);
          fills += 1;
        }
      }
    }
    expect(whole).toBeGreaterThan(0);
    expect(fills).toBeGreaterThan(0);
    console.log(`menu-pictures-fill: answered whole ${whole}, filling ${fills}`);
  });
});

describe('the one thing the painter makes of it', () => {
  let pixi: typeof import('pixi.js');
  let fill: { fillOf: (box: Box, file: Size) => { cut: Box; drawn: Box }; artSprite: (texture: InstanceType<(typeof import('pixi.js'))['Texture']>, box: Box, fills: boolean) => InstanceType<(typeof import('pixi.js'))['Sprite']> };
  interface Size { width: number; height: number }
  interface Box extends Size { x: number; y: number }

  beforeAll(async () => {
    // PixiJS reads the browser's name when it is loaded; the test runs in node, which has none.
    if (typeof navigator === 'undefined') Object.defineProperty(globalThis, 'navigator', { value: { userAgent: '' }, configurable: true });
    pixi = await import('pixi.js');
    fill = (await import('../../src/ui/art-fill')) as unknown as typeof fill;
  });

  /** The land's file as the pack says it, and the window of each family a carried file of the Land view is of. */
  const land = (): Sheet => { const el = of('land_view')[0]!.pictures.find(({ el }) => el.name === GROUND)!.el; return sheets.find((one) => PICTURES_AT + one.file === rowAddress(rowOf(el)!))!; };
  const windows = (): { family: string; box: Box }[] => [...new Set(of('land_view').map(({ held }) => held.file.shape as string))].sort().map((family) => { const ref = referenceSize(family as Family); return { family, box: { x: 0, y: 0, width: ref.width * ref.pxPerPt, height: ref.height * ref.pxPerPt } }; });
  /** Boxes of the test's own: wider than the file's shape, taller, the same shape, smaller than the file and larger. */
  const boxesOf = (file: Size): Box[] => [
    { x: 3, y: 5, width: file.width, height: file.height / 2 }, { x: -7, y: 11, width: file.width / 2, height: file.height },
    { x: 0, y: 0, width: file.width * 2, height: file.height * 2 }, { x: 1, y: 2, width: file.width / 4, height: file.height / 4 },
    { x: 0, y: 0, width: file.width * 3, height: file.height / 3 },
  ];

  it('a picture that fills its box covers the box and no more, keeps its shape, shows a piece inside its file, and keeps the middle in view', () => {
    const file: Size = { width: land().width, height: land().height };
    for (const box of [...boxesOf(file), ...windows().map(({ box }) => box)]) {
      const { cut, drawn } = fill.fillOf(box, file);
      expect(drawn).toEqual(box);
      // The shape is kept: the piece shown has the box's shape.
      expect(cut.width / cut.height).toBeCloseTo(box.width / box.height, NEAR);
      // The piece lies inside the file, and holds one of its two sides whole.
      expect(cut.x).toBeGreaterThanOrEqual(0);
      expect(cut.y).toBeGreaterThanOrEqual(0);
      expect(cut.x + cut.width).toBeLessThanOrEqual(file.width + 10 ** -NEAR);
      expect(cut.y + cut.height).toBeLessThanOrEqual(file.height + 10 ** -NEAR);
      expect(Math.min(Math.abs(cut.width - file.width), Math.abs(cut.height - file.height))).toBeCloseTo(0, NEAR);
      // The middle stays in view.
      expect(cut.x + cut.width / 2).toBeCloseTo(file.width / 2, NEAR);
      expect(cut.y + cut.height / 2).toBeCloseTo(file.height / 2, NEAR);
    }
    const none = { x: 0, y: 0, width: 0, height: 0 };
    expect(fill.fillOf(none, file).drawn).toEqual(none);
    expect(fill.fillOf({ ...none, width: 4, height: 4 }, { width: 0, height: 4 }).drawn).toEqual(none);
  });

  it('THE PICK, MEASURED: how much larger than its file the land\'s picture is drawn to fill the window of each family', () => {
    const file = land();
    const grown = windows().map(({ family, box }) => {
      const { cut, drawn } = fill.fillOf(box, file);
      return { family, box, times: drawn.width / cut.width, shown: (cut.width * cut.height) / (file.width * file.height) };
    });
    expect(grown.length).toBeGreaterThan(0);
    for (const one of grown) { expect(one.times).toBeGreaterThan(0); expect(one.shown).toBeLessThanOrEqual(1 + 10 ** -NEAR); }
    console.log(`menu-pictures-fill: ${file.name} is ${file.width} x ${file.height} px; drawn to fill: ${grown.map((one) => `${one.family} ${one.box.width} x ${one.box.height} px: ${one.times.toFixed(2)} times its file, ${(one.shown * 100).toFixed(0)}% of it in view`).join('; ')}`);
  });

  it('the painter\'s picture: filling, it stands on its box with the piece of the file shown, made once; whole, it is laid as before, never larger than its file', () => {
    const file: Size = { width: land().width, height: land().height };
    const texture = new pixi.Texture({ source: new pixi.TextureSource({ width: file.width, height: file.height }) });
    for (const box of boxesOf(file)) {
      const { cut } = fill.fillOf(box, file);
      const drawn = fill.artSprite(texture, box, true);
      expect(drawn).toBeInstanceOf(pixi.Sprite);
      expect({ x: drawn.x, y: drawn.y }).toEqual({ x: box.x, y: box.y });
      expect(drawn.width).toBeCloseTo(box.width, NEAR);
      expect(drawn.height).toBeCloseTo(box.height, NEAR);
      const frame = drawn.texture.frame;
      expect(drawn.texture.source).toBe(texture.source);
      expect({ x: frame.x, y: frame.y, width: frame.width, height: frame.height }).toEqual(cut);
      // The same piece is not made twice.
      expect(fill.artSprite(texture, box, true).texture).toBe(drawn.texture);
      // Laid whole: the whole file, by the rule of src/ui/art-size.ts, in the middle of the box.
      const whole = fill.artSprite(texture, box, false);
      const size = artSize(box, file);
      expect(whole.texture).toBe(texture);
      expect(whole.width).toBeCloseTo(size.width, NEAR);
      expect(whole.height).toBeCloseTo(size.height, NEAR);
      expect(whole.width).toBeLessThanOrEqual(file.width + 10 ** -NEAR);
      expect(whole.x + whole.width / 2).toBeCloseTo(box.x + box.width / 2, NEAR);
      expect(whole.y + whole.height / 2).toBeCloseTo(box.y + box.height / 2, NEAR);
    }
  });
});
