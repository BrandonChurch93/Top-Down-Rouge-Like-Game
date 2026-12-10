// A JUDGED WINDOW, OPENED AS ITS DEVICE OPENS IT, for the played checks of this folder (row O2087 of the
// keeper's list: "the hand-paint check opens its windows by pixels: its rows for the iPad and the phones prove
// the computer's family", named by the apps' builder of his own checks' cure, b4af732d31).
// WHAT WAS MEASURED, Dec 9, 2026, 11:00:55 to 11:01:23 PM MT, the built page of main c0a13e39 under this
// folder's head, each of the four judged windows opened four ways, `window.game.layout().family` read:
//   the driven drive (`?mode=capture&window=<name>&scene=game`), opened by pixels (the window's px, one px a
//     point, no touch): the window's OWN family in all four (the drive lays it by the window's name). So the
//     hand-paint check and the picture-memory check, which ride the driven drive, did not prove the computer's
//     family: the row's words do not hold of them.
//   the address alone, opened by pixels: the COMPUTER family in all four (ipad at scale 1.0667, the upright
//     phone at 0.6141, the sideways phone at 1.0917). So the checks that play the page as a person opens it
//     (the stand-in check, the ride-first measure, the self-pause probe) rode the computer's family in the
//     iPad's and the phones' windows: the row's words hold of THEM.
//   either drive, opened as its device (points, px a point, touch): the window's own family, the canvas of the
//     window's px.
// THE RULE HELD (tests/doorways/window-opened.test.ts): a played check of this folder that opens the judged
// windows opens each as its device opens it, by `openedAs`, and says the family the page lays beside the
// window's own. The reckoning is the apps' builder's (tests/app/true-window.mjs: the family whose reference
// window in src/data/ui/rules.json is the judged window); no number is typed here.
import { trueWindow } from '../app/true-window.mjs';

/** The judged window `name` as its device opens it: `{ family, context }`, the context for `browser.newContext`. */
export function openedAs(name) {
  return trueWindow(name);
}

/** The line a check says of the family the page lays in the window `name`: `{ ok, text }`. `laid`: `window.game.layout().family` as the page answers it, or null. */
export function familyLine(name, laid) {
  const { family } = trueWindow(name);
  return { ok: laid === family, text: `${name}: the page lays the family of the window, ${family} (it lays ${laid})` };
}
