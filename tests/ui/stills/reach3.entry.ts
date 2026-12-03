// A look at one body's page of the Bestiary as the binder lays it, in a browser (tests/ui/stills/reach3.mjs
// builds and opens this): the app's door reads an account that has met five bodies, so a page of any other body
// is laid here by the same calls the app makes (src/app/game.ts: bound, then compose, then the painter), with the
// shown view and the asked body met and opened. `?body=<id>&pct=<Text size>`; the body's id comes from the kept
// list of the caller. Nothing of the game is typed here. Not a part of the site.
import { Application } from 'pixi.js';
import { bestiaryMoment, screens, shownView } from '../../../src/ui/binders/codex_bestiary';
import { bound } from '../../../src/ui/bound';
import { compose } from '../../../src/ui/compose';
import { freshRunUi } from '../../../src/ui/flow';
import { wellOf, type Piece } from '../../../src/ui/kit-register';
import { hasLayout, loadLayout, loadedLayout, type LayoutFile } from '../../../src/ui/layouts';
import { widthsOwed } from '../../../src/ui/own-words';
import { committedKit, ScreenPainter } from '../../../src/ui/paint';
import { layoutWindow, referenceWindow, type Rect } from '../../../src/ui/window-rule';
import { nameOf, words } from '../../../src/ui/words';

/** What the look laid: the page it took, and each drawn thing's kind, box in px, part and words, for the caller to measure the still by. */
interface Laid { page: string; items: { kind: string; rect: Rect; part?: string; text?: string }[] }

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
    const made = bound(screen, file, null, freshRunUi(), true, sibling, view);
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
  return { page: `${screen}/${moment} ${lay.family} ${pct}`, items };
}

(window as unknown as { look: Promise<Laid> }).look = look();
