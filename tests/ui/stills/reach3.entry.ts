// A look at one body's page of the Bestiary as the binder lays it, in a browser (tests/ui/stills/reach3.mjs
// builds and opens this): the app's door reads an account that has met five bodies, so a page of any other body
// is laid here by the same calls the app makes (src/app/game.ts: bound, then compose, then the painter), with the
// shown view and the asked body met and opened. `?body=<id>&pct=<Text size>`; the body's id comes from the kept
// list of the caller. Nothing of the game is typed here. Not a part of the site.
import { Application } from 'pixi.js';
import { LAND_PAGES, bestiaryMoment, screens, show, shownView } from '../../../src/ui/binders/codex_bestiary';
import { bound } from '../../../src/ui/bound';
import { compose } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import { addressOf, frameIn, wellOf, type KitRegister, type Piece } from '../../../src/ui/kit-register';
import { hasLayout, loadLayout, loadedLayout, type LayoutElement, type LayoutFile } from '../../../src/ui/layouts';
import { widthsOwed } from '../../../src/ui/own-words';
import { committedKit, ScreenPainter } from '../../../src/ui/paint';
import { layoutWindow, referenceWindow, type Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';

/** What the look laid: the page it took, and each drawn thing's kind, box in px, part and words, for the caller to measure the still by; with `?band=drawn`, the bands it read on the pictures. */
interface Laid { page: string; items: { kind: string; rect: Rect; part?: string; text?: string }[]; bands?: Record<string, { px: number[]; pt: number[] }> }

/** The record's own numbers of its reading (research/round7/compose/dk/widgets.py l.2594 to l.2599): a dot of the piece is seen at this alpha, and the piece is clear where so many dots in a row are under it. */
const [SEEN, CLEAR] = [40, 6];
/**
 * How far a frame's band reaches in on its cut picture, in px, in the order left, top, right, bottom (the lead's
 * ruling of Dec 3, 2026, 3:44 PM MT): the record's own walk on the middle row and the middle column, from each
 * edge inward to where the piece is clear. Null where it finds no end.
 */
async function reachPx(address: string): Promise<number[] | null> {
  const picture = await createImageBitmap(await (await fetch(address)).blob(), { premultiplyAlpha: 'none' });
  const canvas = document.createElement('canvas');
  [canvas.width, canvas.height] = [picture.width, picture.height];
  const pen = canvas.getContext('2d')!;
  pen.drawImage(picture, 0, 0);
  const alpha = (x: number, y: number, w: number, h: number): number[] => [...pen.getImageData(x, y, w, h).data].filter((_, i) => i % 4 === 3);
  const reach = (line: number[]): number | null => {
    let seen = false;
    for (let i = 0; i < Math.floor(line.length / 2); i += 1) {
      if (line[i]! >= SEEN) seen = true;
      else if (seen && line.slice(i, i + CLEAR).every((v) => v < SEEN)) return i;
    }
    return null;
  };
  const row = alpha(0, Math.floor(picture.height / 2), picture.width, 1);
  const col = alpha(Math.floor(picture.width / 2), 0, 1, picture.height);
  const got = [reach(row), reach(col), reach([...row].reverse()), reach([...col].reverse())];
  return got.every((n) => n !== null) ? (got as number[]) : null;
}

async function look(): Promise<Laid> {
  const asked = new URLSearchParams(location.search);
  const body = asked.get('body') ?? '';
  const pct = Number(asked.get('pct'));
  const [screen] = screens;
  const moment = bestiaryMoment(body);
  if (moment === null) throw new Error(`The Bestiary has no page for "${body}".`);
  const win = referenceWindow('look', { width: window.innerWidth, height: window.innerHeight });
  const lay = layoutWindow(win);
  const app = new Application();
  await app.init({ width: lay.widthPx, height: lay.heightPx, antialias: true, preserveDrawingBuffer: true, backgroundAlpha: 1 });
  document.body.appendChild(app.canvas);
  const kit = committedKit();
  await kit.ready;
  const file = await loadLayout(screen, moment, lay.family, pct);
  const shown = shownView();
  const view = { ...shown, met: [...new Set([...shown.met, body])], opened: body };
  // `?band=drawn`: the frames' bands are read on the cut pictures here and named on the rows of a register of this
  // look's own, as the register on main will name them (`band_pt`); the binder's `show` is asked with it.
  const bands: Record<string, { px: number[]; pt: number[] }> = {};
  let register: KitRegister = kit.register;
  if (asked.get('band') === 'drawn') {
    for (const [name, row] of Object.entries(kit.register.parts)) {
      if (row.kind !== 'frame' || row.slice === undefined || row.slice_pt === undefined || row.middle === 'own') continue;
      const px = await reachPx(addressOf(row.file));
      if (px !== null) bands[name] = { px, pt: px.map((n) => (n * row.slice_pt!) / row.slice!.top) };
    }
    register = { ...kit.register, parts: { ...kit.register.parts, ...Object.fromEntries(Object.entries(bands).map(([name, band]) => [name, { ...kit.register.parts[name]!, band_pt: band.pt }])) } };
  }
  const drawn = (panel: LayoutElement) => (panel.part === undefined ? null : frameIn(register, panel.part, panel.slice_pt));
  // A binder may take from another moment of its screen, and measures its own words: each is asked and waited for, as the app does.
  let laid: LayoutFile | null = null;
  while (laid === null) {
    const owed: Promise<unknown>[] = [];
    const sibling = (from: string): LayoutFile | null => {
      if (!hasLayout(screen, from, lay.family, pct)) return null;
      const held = loadedLayout(screen, from, lay.family, pct);
      if (held === null) owed.push(loadLayout(screen, from, lay.family, pct));
      return held;
    };
    let made = bound(screen, file, null, freshRunUi(), true, sibling, view);
    if (asked.get('band') === 'drawn') {
      made = { ...file, elements: structuredClone(file.elements) };
      show(made.elements, view, file, () => sibling(LAND_PAGES.lesson)?.elements ?? null, drawn);
    }
    const table = widthsOwed();
    if (table !== null) owed.push(table);
    if (owed.length === 0) laid = made; else await Promise.all(owed);
  }
  const options = {
    overScene: false, words, nameOf, deviceScale: win.deviceScale,
    cut: (part: string): boolean => kit.register.parts[part] !== undefined,
    well: (piece: Piece, rect: Rect): Rect => wellOf(kit.register, piece, rect),
  };
  let composed = compose(laid, lay, options);
  const late = widthsOwed();
  if (late !== null) { await late; composed = compose(laid, lay, options); }
  const painter = new ScreenPainter(kit);
  painter.show(composed, null, null);
  app.stage.addChild(painter.root);
  app.render();
  const items = composed.items.map((item) => ({ kind: item.kind, rect: item.rect, ...('piece' in item && item.piece !== undefined ? { part: item.piece.part } : {}), ...(item.kind === 'text' ? { text: item.text } : {}) }));
  return { page: `${screen}/${moment} ${lay.family} ${pct}`, items, ...(asked.get('band') === 'drawn' ? { bands } : {}) };
}

(window as unknown as { look: Promise<Laid> }).look = look();
