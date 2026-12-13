// THE WINDOWS THE DEVICE'S OWN PRESSES OF THE FIRST-PICTURES CHECK RIDE IN (the keeper's row O3696 of Dec 13,
// 2026; tests/capture/first-pictures-page-check.mjs asks it, tests/capture/first-pictures-presses.test.ts holds
// it). A pure choice: it reads the windows it is handed and nothing else, so a test can feed it the config's
// windows without a browser.
//
// THE CHOICE STANDS HERE AS THE CHECK MADE IT UNTIL NOW, moved and not changed: the mouse in the window named,
// the finger in the config's first window that takes one. The test beside it is red on that first; the cure is
// the commit after.

/**
 * @param {{ name: string, touch?: boolean }} named the window the check was asked for (the config's first with none named)
 * @param {{ name: string, touch?: boolean }[]} all every window of the config, in the config's order
 * @returns {{ device: 'the mouse' | 'a finger', window: { name: string, touch?: boolean } }[]} the presses, the mouse's first
 */
export function pressesOf(named, all) {
  const finger = all.find((w) => w.touch === true) ?? null;
  return [{ device: 'the mouse', window: named }, ...(finger ? [{ device: 'a finger', window: finger }] : [])];
}
