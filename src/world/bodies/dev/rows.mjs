// The cap row a run of the dev page rides in each judged window: the game's own rule (src/app/core.ts
// `capRowOfWindow`: no touch, the computer; else the family the window got, LR515 (d) of
// game-plan/LEAD-RULINGS.md), said for the four windows of config/showcase.json by their names there. The
// headless page has no touch, so the family is said here by the window's name and not read from a pointer.
const ROWS = { wide: 'computer', ipad: 'ipad', phoneUpright: 'phone', phoneSideways: 'phone' };

/** The cap row of a judged window, by its name in config/showcase.json; a window that file does not name is refused. */
export function pageRowOf(name) {
  if (!Object.hasOwn(ROWS, name)) throw new Error(`bodies page: there is no window "${name}" among the judged windows (${Object.keys(ROWS).join(', ')})`);
  return ROWS[name];
}
