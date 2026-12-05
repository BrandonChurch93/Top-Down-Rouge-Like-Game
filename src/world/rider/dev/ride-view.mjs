// THE VIEW A RIDE OF MY OWN HANDS THE RULES (the lead's order of Dec 5, 2026, 1:10 AM MT: `a test that your tool
// hands the rules the same view the app hands them, by windowView, so that no ride of yours can again differ from
// a player's`). A ride made here is drawn by the game's own page (`npm run view`), which lays the real interface
// over it: the rules must have been told of that interface as the app tells them, or the camera stands where no
// player's camera stands. Until this file the wall ride handed the ground and the top strip alone ({w, h, hudTop}),
// with no tray's foot (R96, ViewSize.hudTray) and no part over the field (R82, hudOver): the rules held him at the
// strip's foot and the page drew its tray over him, a picture no player sees (my false fault of 1:02 AM, found by
// the rider's builder's question).
// This file holds no line of the rule: the view is the app's one call (src/ui/hud-top.ts, windowView, on the
// reference window of the shape, at the first Text size), the kind of bar at the start and the view told when
// another bar is owed are the app's (barMemoAtStart, barOwedNow, viewInputOf, joined by bots/bar-view.ts), as
// bots/levels.mjs hands them to the rides of the bots.
//   mods: { levels: bots/levels-ride.ts, bar: bots/bar-view.ts, sim: src/sim/index.ts, hudTop: src/ui/hud-top.ts,
//           rule: src/ui/window-rule.ts }; io: { read(file) }.
// It gives the window as the ride takes it (its cap row, its box), the view of the run's start and the teller
// whose word is handed to the rules before each step.
export function rideViewOf(mods, io, data, level, windowName) {
  const { levels, bar, sim, hudTop, rule } = mods;
  const textPct = rule.textScales()[0] * 100;
  // the window's whole view by the app's one call, under a kind of bar (bots/levels.mjs, `viewOf`)
  const viewOf = (name, size, d, kind) => {
    const win = rule.referenceWindow(name, size);
    return hudTop.windowView(win, rule.layoutWindow(win), d, textPct, kind);
  };
  const windowRule = {
    shareOf: (name, size) => hudTop.hudTopShareOf(rule.referenceWindow(name, size), textPct),
    familyOf: (name, size) => rule.layoutWindow(rule.referenceWindow(name, size)).family,
    viewOf,
    // the app's rule of the bar's view (bots/bar-view.ts, owedRule: since main 5c604899 rideWindows refuses a rule
    // that hands no `viewOf` and no `bar`, as bots/levels.mjs and tests/bots/doubles.ts hand them)
    bar: hudTop,
  };
  const window = levels.rideWindows(sim, io, data, windowRule).find((w) => w.name === windowName);
  if (!window) throw new Error(`config/showcase.json holds no window "${windowName}"`);
  // the strip of the level's first bar at the start, the next kind's as the app's step() tells it (bots/bar-view.ts)
  const barView = bar.barViewOf(hudTop, data, level, (kind) => viewOf(window.name, window.box, data, kind));
  return { window, start: barView.start, teller: barView.teller() };
}
