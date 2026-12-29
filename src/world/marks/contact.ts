import type { WorldItem, WorldSink } from '../../contracts/world';
import { REDUCE_MOTION_BIT } from './numbers';
import type { Card } from './shapes';
import { swingLA2 } from './swing-la2';
import { swingLA3 } from './swing-la3';
import { swingLA4 } from './swing-la4';
import { swingLA5 } from './swing-la5';
import { swingLA6 } from './swing-la6';
import { swingLA7 } from './swing-la7';
import { swingLA8 } from './swing-la8';
import { hookLA1 } from './hook-la1';
import { hookLA2 } from './hook-la2';
import { hookLA3 } from './hook-la3';
import { hookLA4 } from './hook-la4';
import { hookLA5 } from './hook-la5';
import { hookLA6 } from './hook-la6';
import { hookLA7 } from './hook-la7';
import { hookLA8 } from './hook-la8';
import { shoveLA2 } from './shove-la2';
import { shoveLA3 } from './shove-la3';
import { shoveLA4 } from './shove-la4';
import { shoveLA7 } from './shove-la7';
import { breachLA1 } from './breach-la1';
import { breachLA5 } from './breach-la5';
import { breachLA6 } from './breach-la6';
import { breachLA8 } from './breach-la8';
import { crestLA1 } from './crest-la1';
import { crestLA2 } from './crest-la2';
import { crestLA3 } from './crest-la3';
import { crestLA4 } from './crest-la4';
import { crestLA5, snowslide } from './crest-la5';
import { crestLA6 } from './crest-la6';
import { crestLA7 } from './crest-la7';
import { crestLA8 } from './crest-la8';

type Stroke = typeof hookLA1;
const swing: Record<string, Stroke | undefined> = {
  LA2: swingLA2, LA3: swingLA3, LA4: swingLA4,
  LA5: swingLA5, LA6: swingLA6, LA7: swingLA7, LA8: swingLA8,
};
// In span units, cutting() tests a square around the frame's half-diagonal.
// Reserve the square's corners and any sideways travel of a tilted hitch.
function chestFit(offset: number, width: number, height: number, tilt = 0) {
  return { offset, inset: Math.hypot(width, height) / Math.SQRT2 + 2 * offset * Math.sin(tilt / 2) };
}
const railFit: Record<string, { offset: number; inset: number } | undefined> = {
  LA2: chestFit(.07, .67, .46, .26),
  LA3: { offset: .099, inset: .53 },
  LA4: chestFit(.194, .38, .202, .27),
  LA6: chestFit(.15, .52, .276),
  LA7: { offset: .14, inset: .38 },
};
const hook: Record<string, Stroke | undefined> = {
  LA1: hookLA1, LA2: hookLA2, LA3: hookLA3, LA4: hookLA4,
  LA5: hookLA5, LA6: hookLA6, LA7: hookLA7, LA8: hookLA8,
};
const shove: Record<string, Stroke | undefined> = {
  LA2: shoveLA2, LA3: shoveLA3, LA4: shoveLA4, LA7: shoveLA7,
};
const breach: Record<string, typeof breachLA1 | undefined> = {
  LA1: breachLA1,
  LA5: breachLA5, LA6: breachLA6, LA8: breachLA8,
};
const crest: Record<string, Stroke | undefined> = {
  LA1: crestLA1, LA2: crestLA2, LA3: crestLA3, LA4: crestLA4,
  LA5: crestLA5, LA6: crestLA6, LA7: crestLA7, LA8: crestLA8,
};

/** The band itself keeps advancing with the rules under Reduce Motion.
 * Only the tilt and rise of its loose pieces hold at the midpoint. */
function wave(it: WorldItem, card: Exclude<Card, { kind: 'lane' }>, sink: WorldSink, t: number): void {
  if (!it.crestLand || (it.card !== 'B3' && it.card !== 'G1' && it.card !== 'G4')) return;
  const artist = crest[it.crestLand];
  if (!artist) return;
  const inner = it.part?.inner ?? card.hole, outer = it.part?.outer ?? card.r;
  const dir = it.part?.angle ?? (card.kind === 'wedge' ? card.dir : 0);
  const half = it.part?.arc ?? (card.kind === 'wedge' ? card.half : Math.PI);
  if (!(inner >= 0 && outer > inner && outer <= card.r + 1e-8 && half > 0 && half <= Math.PI)) return;
  if (it.crestLand === 'LA5' && it.card === 'B3') {
    return snowslide(sink, card.x, card.y, inner, outer, dir, half);
  }

  // Fixed bearings per sector, not a wheel rotating through the gaps. A thin
  // first tick fits smaller fragments rather than painting in front of the wave.
  const count = Math.max(1, Math.round(half * 8 / Math.PI));
  const mid = (inner + outer) / 2, slice = half / count;
  const span = Math.min(.43, .86 * (outer - inner), 1.8 * mid * Math.sin(slice));
  for (let i = 0; i < count; i++) {
    const a = dir + (2 * i + 1 - count) * slice;
    artist(sink, card.x + mid * Math.cos(a), card.y + mid * Math.sin(a), a, span, t);
  }
}

/** Paint on the original ground fill, before its rims. The rules already
 * resolve the whole swing on contact; never defer damage to a moving tip. */
export function contact(it: WorldItem, card: Card, sink: WorldSink): void {
  const { liveAt, endAt, swingLand, contactLand } = it, now = sink.now;
  if (it.kind !== 'hazard' || it.form !== 'live' || it.seen || it.line || it.edges || it.lordMark ||
      !(card.r > 0) || card.kind === 'lane' || liveAt === undefined || endAt === undefined ||
      now === undefined || !(now >= liveAt && now < endAt)) return;
  const t = it.flags & REDUCE_MOTION_BIT ? .5 : (now - liveAt) / (endAt - liveAt);
  if (it.crestLand) return wave(it, card, sink, t);
  if (card.hole) return;
  const { x, y, r } = card;
  if (card.kind === 'round') {
    if (contactLand && it.card === 'G3') breach[contactLand]?.(sink, x, y, r, t);
    return;
  }
  const push = it.card === 'Giant Shield Shove, inherited giant Heavy Shieldbearer move';
  const artist = swingLand && it.card === 'R4' ? swing[swingLand] :
    contactLand && push ? shove[contactLand] :
    contactLand && it.card === 'Giant Hook, inherited giant Swarmer move' ? hook[contactLand] : undefined;
  if (!artist) return;
  const reach = r * (push ? .53 + .15*t : swingLand ? .68 : .74);
  const span = r * (push || swingLand ? .52 : .42);
  const margin = Math.asin(span / (2 * reach)) + .035;
  if (!(card.half > margin)) return;
  // The Boar and Acolyte cuts descend on either side. Mirror their travel and
  // bevel together about the locked cone, never about the moving rider.
  const side = artist === hookLA1 || artist === hookLA8 ? it.facing : 1;
  let angle = push ? card.dir : card.dir + side * (2*t - 1) * (card.half - margin);
  const ring = it.paintCut?.ring;
  const fit = ring && swingLand && it.card === 'R4' ? railFit[swingLand] : undefined;
  if (fit && ring) {
    // Sweep only the part of the locked arc where the chest fits, or
    // it disappears before damage ends when the Runner hugs the rail.
    const dx = ring.x - x, dy = ring.y - y, distance = Math.hypot(dx, dy);
    const orbit = reach + fit.offset * span;
    const inside = ring.r - fit.inset * span;
    if (distance > 0 && distance + orbit > inside) {
      const cosine = (distance * distance + orbit * orbit - inside * inside) / (2 * distance * orbit);
      const arc = Math.acos(Math.min(1, cosine));
      const delta = Math.atan2(dy, dx) - card.dir;
      const inward = Math.atan2(Math.sin(delta), Math.cos(delta));
      const start = Math.max(margin - card.half, inward - arc);
      const end = Math.min(card.half - margin, inward + arc);
      if (end > start) angle = card.dir + start + t * (end - start);
    }
  }
  artist(sink, x + Math.cos(angle)*reach, y + Math.sin(angle)*reach, angle, span, t, side);
}
