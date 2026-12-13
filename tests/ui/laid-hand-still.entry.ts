// The page of tests/ui/laid-hand-still.mjs: ONE file laid by src/ui/lay-hand.mjs (src/ui/laid/level_up/), drawn
// alone by the app's own composer and painter (src/ui/compose.ts, src/ui/paint.ts) with the committed kit's
// pictures, in the judged window of its family at its true size. Nothing of the game is typed here: the window
// comes from the tool by its name and size (config/showcase.json), the file by its name. It is the FILE that is
// drawn, with the field's stand-in of the file under it; no ride runs. Not a test and not a part of the site.
import { Application, Graphics } from 'pixi.js';
import { iconWidth } from '../../src/ui/beside';
import { compose } from '../../src/ui/compose';
import { lessonInHint, sayInHint } from '../../src/ui/hand-face';
import { wellOf } from '../../src/ui/kit-register';
import type { Piece } from '../../src/ui/kit-register';
import type { LayoutFile } from '../../src/ui/layouts';
import { widths } from '../../src/ui/own-words';
import { committedKit, ScreenPainter } from '../../src/ui/paint';
import { layoutWindow, referenceWindow } from '../../src/ui/window-rule';
import { nameOf, words } from '../../src/ui/words';

/** The frames the look waits with no new picture come before it is called still: the tool's own, no number of the game. */
const STILL_FRAMES = 30;
/** The most frames the look waits in all: the tool's own. */
const MOST_FRAMES = 600;

/** The mark of the window's middle (`?middle=1`): its width in px and its colour, the tool's own; no part of the game. */
const MARK = { width: 2, color: 0xff00ff, alpha: 0.8 };

const frame = () => new Promise<void>((done) => requestAnimationFrame(() => done()));

async function look(): Promise<{ faults: readonly string[]; controls: number; items: number }> {
  const asked = new URLSearchParams(location.search);
  const file = (await (await fetch(`laid/${asked.get('file')}`)).json()) as LayoutFile;
  // A LESSON IN THE HINT'S PLACE (`?lesson=<its text key>`; the lead's sa153 of Dec 13, 2026: stills at Text 100 and
  // 150): the file's hint says the lesson as the hand's binder says it on a hand where it is due
  // (src/ui/hand-face.ts `lessonInHint`, `sayInHint`), nothing else of the file touched. A lesson that does not
  // fit is not laid and is told as a fault of the look.
  const own: string[] = [];
  const lesson = asked.get('lesson');
  if (lesson !== null) {
    await widths();
    const said = lessonInHint(lesson, file.elements, file);
    if (said === null) own.push(`the lesson ${lesson} does not stand in the hint's place of ${asked.get('file')}`);
    else sayInHint(file.elements, said);
  }
  const win = referenceWindow(asked.get('window') ?? '', { width: Number(asked.get('width')), height: Number(asked.get('height')) });
  const lay = layoutWindow(win);
  const app = new Application();
  await app.init({ width: win.width, height: win.height, antialias: true, preserveDrawingBuffer: true, backgroundAlpha: 1, resolution: 1, autoDensity: false });
  app.canvas.style.display = 'block';
  document.body.style.margin = '0';
  document.body.appendChild(app.canvas);
  const kit = committedKit();
  await kit.ready;
  const painter = new ScreenPainter(kit);
  app.stage.addChild(painter.root);
  // As the app composes a screen (src/app/game.ts): the kit's cut parts, a bar's well and an icon's width by the register.
  // THE MIDDLE MARKED (the lead's sa147 (3): "with the middle marked, so the eye can judge"): a line of the tool's
  // own down the middle of the window, over the screen. It is no part of the laid file.
  if (asked.get('middle') !== null) app.stage.addChild(new Graphics().rect((win.width - MARK.width) / 2, 0, MARK.width, win.height).fill({ color: MARK.color, alpha: MARK.alpha }));
  const draw = () => compose(file, lay, {
    overScene: false, words, nameOf, deviceScale: win.deviceScale, scroll: {},
    cut: (part) => kit.register.parts[part] !== undefined,
    well: (piece: Piece, rect) => wellOf(kit.register, piece, rect),
    iconWidth: (piece: Piece, h) => iconWidth(kit.register, piece, h),
  });
  let composed = draw();
  let stamp = kit.stamp();
  let still = 0;
  for (let n = 0; n < MOST_FRAMES && still < STILL_FRAMES; n += 1) {
    composed = draw();
    painter.show(composed, null, null);
    app.render();
    await frame();
    still = kit.stamp() === stamp ? still + 1 : 0;
    stamp = kit.stamp();
  }
  return { faults: [...kit.faults(), ...own], controls: composed.controls.length, items: composed.items.length };
}

(window as unknown as { look: Promise<unknown> }).look = look();
