import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import { cutting } from './hole';
import { driveLA1 } from './drive-la1';
import { pounceLA1 } from './pounce-la1';
import { goreLA1, swoopLA1 } from './travel-la1';
import { driveLA2 } from './drive-la2';
import { pounceLA2 } from './pounce-la2';
import { goreLA2, swoopLA2 } from './travel-la2';
import { driveLA3 } from './drive-la3';
import { pounceLA3 } from './pounce-la3';
import { goreLA3, swoopLA3 } from './travel-la3';
import { driveLA4 } from './drive-la4';
import { pounceLA4 } from './pounce-la4';
import { goreLA4, swoopLA4 } from './travel-la4';
import { driveLA5 } from './drive-la5';
import { pounceLA5 } from './pounce-la5';
import { goreLA5, swoopLA5 } from './travel-la5';
import { driveLA6 } from './drive-la6';
import { pounceLA6 } from './pounce-la6';
import { goreLA6, swoopLA6 } from './travel-la6';
import { driveLA7 } from './drive-la7';
import { pounceLA7 } from './pounce-la7';
import { goreLA7, swoopLA7 } from './travel-la7';
import { driveLA8 } from './drive-la8';
import { pounceLA8 } from './pounce-la8';
import { goreLA8, swoopLA8 } from './travel-la8';

interface RushArt {
  drive: typeof driveLA1;
  gore: typeof goreLA1;
  swoop: typeof swoopLA1;
  pounce: typeof pounceLA1;
}

const artists: Record<string, RushArt | undefined> = {
  LA1: { drive: driveLA1, gore: goreLA1, swoop: swoopLA1, pounce: pounceLA1 },
  LA2: { drive: driveLA2, gore: goreLA2, swoop: swoopLA2, pounce: pounceLA2 },
  LA3: { drive: driveLA3, gore: goreLA3, swoop: swoopLA3, pounce: pounceLA3 },
  LA4: { drive: driveLA4, gore: goreLA4, swoop: swoopLA4, pounce: pounceLA4 },
  LA5: { drive: driveLA5, gore: goreLA5, swoop: swoopLA5, pounce: pounceLA5 },
  LA6: { drive: driveLA6, gore: goreLA6, swoop: swoopLA6, pounce: pounceLA6 },
  LA7: { drive: driveLA7, gore: goreLA7, swoop: swoopLA7, pounce: pounceLA7 },
  LA8: { drive: driveLA8, gore: goreLA8, swoop: swoopLA8, pounce: pounceLA8 },
};

/** The art rides inside the actual hit. The long forecast, repeated rims,
 * and a second lane waiting for the first pass carry none of it. */
export function shortPounce(it: WorldItem): boolean {
  return it.liveBox !== undefined && !!it.rushLand && (it.card === 'G2' ||
    ((it.rushLand === 'LA3' || it.rushLand === 'LA8') && it.card === 'Giant Cut-in, inherited giant Pack Flanker move'));
}

export function rush(it: WorldItem, sink: WorldSink): void {
  const { rushLand, liveAt, endAt, liveBox, liveCapsule, pounceAngle } = it;
  const now = sink.now;
  if (!rushLand || it.kind !== 'hazard' || it.form !== 'live' || it.seen || it.line || it.edges || it.lordMark ||
      liveAt === undefined || endAt === undefined || now === undefined || !(now >= liveAt && now < endAt)) return;
  const art = artists[rushLand];
  if (!art) return;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  if (liveCapsule && pounceAngle !== undefined &&
      (it.card === 'G2' || it.card === 'Giant Cut-in, inherited giant Pack Flanker move')) {
    const { x1, y1, r } = liveCapsule;
    if (r > 0 && Number.isFinite(x1 + y1 + r + pounceAngle)) art.pounce(sink, x1, y1, pounceAngle, 2*r, t);
    return;
  }
  if (!liveBox) return;
  if (shortPounce(it)) {
    const { x, y, hx, hy, w } = liveBox;
    const r = Math.min(w, Math.hypot(hx, hy));
    // Most pounce cuts reserve an axis-aligned square. At a diagonal
    // fence its corners can cross the rim. Inscribe that square in the
    // hit instead; Hellhound and Eye-Wheel check individual rotated crops.
    const inset = it.card === 'G2' && rushLand !== 'LA6' && rushLand !== 'LA8' && it.paintCut?.ring && cutting(sink, x, y, r);
    const span = 2 * r * (inset ? Math.SQRT1_2 : 1);
    art.pounce(sink, x, y, Math.atan2(hy, hx), span, t);
    return;
  }
  const paint = it.card === 'B1' || it.card === 'B4' ? art.drive : it.card === 'R3' ? art.gore :
    it.card === 'S1' || it.card === 'S4' ? art.swoop : undefined;
  if (!paint) return;
  const { x, y, hx, hy, w } = liveBox;
  const depth = 2 * Math.hypot(hx, hy);
  if (depth > 0 && w > 0 && Number.isFinite(x + y + depth + w)) paint(sink, x, y, Math.atan2(hy, hx), depth, 2*w, t);
}
