// The dev page's line for the cure's sheet (dev/still.mjs --rim pale|whole): the game as it is, with each
// danger mark's rim laid again over the bodies (dev/rim-over.ts). The game's own files are not changed.
// The line is laid less the mark's maker (the lead's ruling of Dec 4, 2026, 4:34 PM MT), whom the page reads
// from the game's own state (dev/maker.ts; Game.state(), src/contracts/game.ts). `--rim-show nomaker` lays
// it as if nobody made any mark; `box` and `bare` show the maker's box and the picture bare of the maker in
// the line's place (dev/rim-over.ts, RimShow: a sheet's proof).
import type { Game } from '../../../contracts/game';
import { afterBoot } from './after-boot';
import { makerIn } from './maker';
import { rimOver, rimsLaid, type RimShow } from './rim-over';
import { RIM_LINES, type RimLine } from './rim';

const SHOWS = ['line', 'nomaker', 'box', 'bare'] as const;
const page = window as unknown as { marksRim?: string; marksRimShow?: string; game?: Game };
const asked = page.marksRim;
if (asked === undefined || !RIM_LINES.includes(asked as RimLine)) throw new Error(`The rim's line is one of ${RIM_LINES.join(', ')}: "${String(asked)}" was asked`);
const show = page.marksRimShow ?? 'line';
if (!(SHOWS as readonly string[]).includes(show)) throw new Error(`What is shown of the rim is one of ${SHOWS.join(', ')}: "${show}" was asked`);
afterBoot(() => rimOver(
  asked as RimLine,
  show === 'nomaker' ? null : (mark) => makerIn(page.game?.state(), mark),
  show === 'box' || show === 'bare' ? (show as RimShow) : 'line',
));
(window as unknown as { marksRimsLaid: () => number }).marksRimsLaid = rimsLaid;
