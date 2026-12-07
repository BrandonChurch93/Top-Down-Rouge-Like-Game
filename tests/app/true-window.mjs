// A JUDGED WINDOW AS ITS DEVICE OPENS IT. config/showcase.json names the four judged windows in px
// (1179 by 2556 for the upright phone); the page lays a family by the window rule (game-plan/LEAD-RULINGS.md
// LR515), which reads the window in POINTS and whether it is touched. A check that opens 1179 by 2556 at one px a
// point and with no touch is given the COMPUTER family in a tall window (MEASURED Dec 7, 2026:
// `game.layout()` says family "computer", scale 0.614), and proves nothing of the phone.
// Here: the family whose reference window (src/data/ui/rules.json `shapes`: points, px a point, touch) is the
// judged window, and the browser's context that opens it so. No number is typed: all are the data's.
import { config, readJson } from '../../tools/lib.mjs';

/** The family of a judged window and the context a browser opens it in: `{ family, context }`. */
export function trueWindow(name) {
  const win = config().windows[name];
  if (typeof win !== 'object') throw new Error(`No window named ${name} in config/showcase.json.`);
  const shapes = readJson('src/data/ui/rules.json').shapes;
  const family = Object.keys(shapes).find((f) => Array.isArray(shapes[f].pt) && shapes[f].pt[0] * shapes[f].px_per_pt === win.width && shapes[f].pt[1] * shapes[f].px_per_pt === win.height);
  if (family === undefined) throw new Error(`No family of src/data/ui/rules.json has a reference window of ${win.width} by ${win.height} px.`);
  const shape = shapes[family];
  return { family, context: { viewport: { width: shape.pt[0], height: shape.pt[1] }, deviceScaleFactor: shape.px_per_pt, hasTouch: shape.touch === true } };
}
