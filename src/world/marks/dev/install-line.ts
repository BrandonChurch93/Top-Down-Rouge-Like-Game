// The dev page's views of the game's own pale line (dev/still.mjs --line off|whole|box|bare; dev/line-game.ts):
// the game as it is, with the second item of each danger mark (R123) shown the page's way. The game's own
// files are not changed. Who made a mark is read from the game's own state (dev/maker.ts; Game.state(),
// src/contracts/game.ts), for `bare` alone. `window.marksLinesSeen()` says how many second items reached
// the page: none means the scene on this tree lists none, and the stills then show no line whatever is asked.
import type { Game } from '../../../contracts/game';
import { afterBoot } from './after-boot';
import { LINE_SHOWS, lineGame, linesSeen, type LineShow } from './line-game';
import { makerIn } from './maker';

const page = window as unknown as { marksLine?: string; game?: Game };
const asked = page.marksLine;
if (asked === undefined || !(LINE_SHOWS as readonly string[]).includes(asked)) throw new Error(`What is shown of the game's line is one of ${LINE_SHOWS.join(', ')}: "${String(asked)}" was asked`);
afterBoot(() => lineGame(asked as LineShow, (mark) => makerIn(page.game?.state(), mark)));
(window as unknown as { marksLinesSeen: () => number }).marksLinesSeen = linesSeen;
