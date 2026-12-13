// THE WINDOWS THE DEVICE'S OWN PRESSES OF THE FIRST-PICTURES CHECK RIDE IN (the keeper's row O3696 of Dec 13,
// 2026; tests/capture/first-pictures-page-check.mjs asks it, tests/capture/first-pictures-presses.test.ts holds
// it). A pure choice: it reads the windows it is handed and nothing else, so a test can feed it the config's
// windows without a browser.
//
// EACH PRESS RIDES IN A WINDOW THAT HAS ITS DEVICE, THE NAMED ONE FIRST, as the road's check presses
// (tests/capture/road-page-check.mjs: "by a finger where the window takes one, the mouse where it takes none").
// Before, the mouse pressed in the window named, a window of a finger too, and the finger in the config's first
// window that takes one whatever was named: a leg named for a touch window proved the press of a device that
// window does not have, and nothing of a finger in it (floor reader 5, Dec 13, 2026, 9:06 AM MT, seen beside
// row O3688).
// PICK (the keeper's yes of Dec 13, 2026, 9:55 AM MT, on my read; the reading easiest to undo that closes the
// hole): the other device's press is not dropped from a leg; it rides in the config's first window that has
// that device, so every leg carries the same lines where the config holds windows of both kinds.

/** @param {{ touch?: boolean }} window */
const takesFinger = (window) => window.touch === true;

/**
 * @param {{ name: string, touch?: boolean }} named the window the check was asked for (the config's first with none named)
 * @param {{ name: string, touch?: boolean }[]} all every window of the config, in the config's order
 * @returns {{ device: 'the mouse' | 'a finger', window: { name: string, touch?: boolean } }[]} the presses, the mouse's first
 */
export function pressesOf(named, all) {
  const mouse = takesFinger(named) ? all.find((w) => !takesFinger(w)) ?? null : named;
  const finger = takesFinger(named) ? named : all.find(takesFinger) ?? null;
  return [...(mouse ? [{ device: 'the mouse', window: mouse }] : []), ...(finger ? [{ device: 'a finger', window: finger }] : [])];
}
