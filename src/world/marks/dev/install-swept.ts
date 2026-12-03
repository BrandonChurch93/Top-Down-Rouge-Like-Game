// The dev page's line for a swept shot's line (the lead's mails of Dec 3, 2026, 7:55 and 7:59 AM MT, BUILD-28
// 2d): no card of main says the footprint `boltLine` in the state yet, and the scene writes no footprint's
// word on an item, so the built page cannot show the round line. This line names the row `hazard` again
// after the app's boot with a painter that hands every lane on with the word `boltLine` on it, so a lane of
// the ride is painted as a swept shot's line will be: the shape is the proof, the card is not that card.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { ANY, register } from '../../index';
import { hazard } from '../paint';
import { afterBoot } from './after-boot';

const SWEPT = 'boltLine';
const swept: WorldPainter = (it, sink) => hazard(it.look.startsWith('capsule') ? ({ ...it, mark: SWEPT } as WorldItem) : it, sink);

afterBoot(() => register('hazard', ANY, ANY, swept));
