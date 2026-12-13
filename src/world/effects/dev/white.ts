// THE WHITE OF A HIT FOE AT A SHARE OF ITSELF, FOR A MEASURE ALONE (row O2983 (b), Dec 13, 2026; the lead's fx174 (2) (b): "the lights with the
// white of a hit foe second, until it reads under 0.8 with the three sweeps out"). MEASURED that day: with the three sweeps out the white alone
// reads 1.485 of the safe area at blocks of 60 css px and the lights alone 0.495; laid as reduced lays it, the white adds nothing over the
// lights. Where between the two it crosses the lead's working bar is a search, and the tool had no word for it.
//
// THE LEAD'S fx187 of Dec 13, 2026, 11:03 AM MT, (4)(a): "The search from the top down by your tool word, on the same 180 steps: the highest
// share at which the second reads under 0.8 with the three sweeps out. The tool word turns no look"; (4)(c): "the whole shape of a regular
// and of an elite ... ONLY its strength under on moves. The softer pulse of a boss, a lord and a giant, reduced and off are not turned".
//
// A helper of the dev page and of the stills tool (`--calm enemy:white@<share>`; dev.ts, calmKinds). NOTHING OF THE GAME READS IT AND IT TURNS
// NO LOOK: the white is the bodies' painters' (src/world/bodies/regular.ts and its fellows; plan.ts, hitLookOf, hitPulseRgb), who lay it whole
// under Flashing on. What a run with this word shows is what such a painter WOULD lay at that share: the game lays none of it.
//
// THE RULE: of the calls a hit body's own painter makes of its sink, the one that lays the body's own shape in the hit pulse's colour as
// paint (not added) is laid at `share` of its strength: a `shapeOf` in that colour (the flash made at the draw, src/world/bodies/flash.ts and
// regular.ts at `one`), or a `picture` of a stored flash frame (`<part>/flash-<key>`, FLASH.stored) in that colour. Every other call goes
// through as it is: the body's plain frame, its edge, the ice's wash and the elite's rim (other colours), any added picture. No call is
// added, dropped or put in another order. It holds no number of the game: the share is the caller's, the colour is asked of the bodies' plan.
// NOT TOLD APART: a wash or a rim laid in the very colour of the pulse would be scaled with it (none is today: the ice's is the block's own).
// WHICH BODIES: one that wears the hit's bit, and of its calls only those made while its own painter would lay the WHOLE white: the bodies'
// plan is asked at the call itself, as that painter asks it (hitLookOf of the sink's word, the form the one that draws now: plan.ts,
// paintedAs), and answers 'white' with Flashing on for a form that is not capped. So the softer pulse of a capped form (a boss, a lord, a
// giant) and every body under reduced or off are laid as they are, by the plan's own answer and not by a form this file is told.

import type { WorldPainter, WorldSink } from '../../../contracts/world';
import { FLAG } from '../../index';
import { FLASH } from '../../bodies/flash';
import { hitLookOf, hitPulseRgb } from '../../bodies/plan';

/** The how of `calmKinds` that asks this: `white@0.5` is the white at half of itself. */
export const WHITE_HOW = 'white@';

/** The words of a call of a sink's `picture` or `shapeOf` this rule reads, by their place: the two words lay them alike (src/contracts/world.ts l.1257, l.1278). */
const FRAME_AT = 0, TINT_AT = 6, ALPHA_AT = 7, ADD_AT = 10;

/**
 * The share a how asks, or null where the how is not this one. A how of this kind with no share over 0 and up to 1 (0 itself is `noflash`'s
 * to ask; 1 lays the white as the game does and is a control) is a fault of the asker.
 */
export function whiteShareOf(how: string): number | null {
  if (!how.startsWith(WHITE_HOW)) return null;
  const text = how.slice(WHITE_HOW.length);
  const share = Number(text);
  if (text === '' || !(share > 0 && share <= 1)) throw new Error(`effects dev: ${WHITE_HOW}<share> wants a share over 0 and up to 1; got ${how}`);
  return share;
}

/** The two words of a sink that lay a picture's or a shape's colour (src/contracts/world.ts, WorldSink). */
export type WhiteVia = 'picture' | 'shapeOf';

/** True where a call lays a body's shape in the hit pulse's colour as paint: the white of a hit. */
export function isHitWhite(via: WhiteVia, call: readonly unknown[], pulseRgb: number): boolean {
  if (call[TINT_AT] !== pulseRgb || call[ADD_AT] === true) return false;
  if (via === 'shapeOf') return true;
  const name = String(call[FRAME_AT]);
  const cut = name.indexOf('/');
  return cut >= 0 && name.slice(cut + 1).startsWith(FLASH.prefix);
}

/** The call as it is laid under the rule: a copy at `share` of its strength where it is the white of a hit, else the very call handed. */
export function whiteCall<C extends readonly unknown[]>(via: WhiteVia, call: C, share: number, pulseRgb: number): C {
  if (!isHitWhite(via, call, pulseRgb)) return call;
  const out = [...call];
  out[ALPHA_AT] = Number(call[ALPHA_AT]) * share;
  return out as unknown as C;
}

/**
 * A sink that lays all as `sink` does but the white of a hit, laid at `share` of its strength while the bodies' plan says the body that
 * draws now is laid the whole white (WHICH BODIES above). Every other word of the sink is the sink's own (the new sink stands on it);
 * `shapeOf` is there only where the sink has it, as a painter asks (regular.ts at `one`).
 */
export function whiteSink(sink: WorldSink, share: number): WorldSink {
  const held = sinks.get(sink);
  if (held !== undefined && held.share === share) return held.out;
  const pulse = hitPulseRgb();
  const out = Object.create(sink) as WorldSink;
  const whole = (): boolean => hitLookOf(sink.flashing) === 'white';
  const picture: WorldSink['picture'] = (...call) => { sink.picture(...(whole() ? whiteCall('picture', call, share, pulse) : call)); };
  Object.defineProperty(out, 'picture', { value: picture, enumerable: true });
  const shapeOf = sink.shapeOf;
  if (shapeOf !== undefined) {
    const made: NonNullable<WorldSink['shapeOf']> = (...call) => { shapeOf.call(sink, ...(whole() ? whiteCall('shapeOf', call, share, pulse) : call)); };
    Object.defineProperty(out, 'shapeOf', { value: made, enumerable: true });
  }
  sinks.set(sink, { share, out });
  return out;
}
/** The sink last made for a sink (a draw hands one sink to every painter: one is made a draw's sink, not one a body). */
const sinks = new WeakMap<WorldSink, { share: number; out: WorldSink }>();

/**
 * The game's own painter of a body, handed `whiteSink` where the body wears the hit's bit, else its own sink. The item is handed on as it is.
 */
export function whiteAt(game: WorldPainter, share: number): WorldPainter {
  return (item, sink) => { game(item, (item.flags & FLAG.flash) !== 0 ? whiteSink(sink, share) : sink); };
}
