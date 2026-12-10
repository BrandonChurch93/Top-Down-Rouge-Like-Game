// THE GREAT BARREL'S BURST (the Powder-Badger's stronger form, card Bo4): THE SHEET'S THREE LOOKS. The look `great`
// is in the game since the lead's ruling of Dec 5, 2026, 4:07 PM MT (src/world/effects/great.ts, with the rule of
// the smoke after the strike, which the draft sheet does not show); the other two stand here for the sheet alone. The barrel's own picture with its three fuse states is the giants painter's (his mail of Dec 5, 2026,
// 3:12 PM MT: `assets-src/body-la1-great-barrel/keys/fuse-3.png`, `fuse-2.png`, `fuse-1.png` on agent/world-giants
// ee1fac55, in no pack yet); the ring and its three fuse marks are the marks painter's; the burst is this file's (the lead's mail of Dec 5, 2026, 2:40 PM MT:
// "Next as your list stands: the leg of a shot outside a hazard and the coins before the Great Barrel"; the standing
// rule: "A sheet before a build each time; no new take without a line to me").
//
// THE PLAN (game-plan/ENEMIES-bosses.md):
//   l.404: "Visible change on the Keep body: the frame of kegs is replaced by one great barrel with three lit fuses
//     on its lid (EN9-3, drawn)."
//   l.409 (Card Bo4, Tell): "one Landing ring of radius 3.5 L around the spot where the barrel is set; three fuse
//     marks on its rim burn down one after another, 0.8 s each, so the rider can count".
//   l.410 (Wind-up): "it unshoulders the great barrel with both arms, sets it down and slaps the lid; then it runs
//     away at Run."
//   l.411 (Strike): "the barrel bursts. Heavy. Any of its other kegs or ground kegs inside the ring go off with it."
//   l.413: "Also to be drawn: the great barrel with its three fuse states."
//
// NO TAKE: every piece here is one the pack holds (the part fx-keg: the standing keg, its two puffs, its ten
// splinters; the steel part's sparks) or the code's own paint. The pack holds each piece at ONE size (the largest
// window's pixels for its L): a piece laid larger than its own size is SOFT and its dark line THICK. The sheet shows
// what that costs; what a take would mend is said on it.
//
// The numbers of the game (the ring's radius, the tell's and the strike's ticks) are handed in by the page, which
// reads them by name from src/data: none is typed here. What stands in GREAT is the LOOK alone: shares, each a PICK
// of the sheet, marked. Nothing here reads a clock or a random number: what turns, turns by the item's own share,
// by `sink.now` and by the burst's own id.
import type { WorldSink } from '../../../contracts/world';
import { greatBurst as greatBurstOfTheGame, greatBurstLife } from '../great';
import { kegBlast, kegBlastLife } from '../kegs';
import type { KegBurst } from '../kegs';
import type { FrameBook } from '../steel';

export { GREAT, greatBurstLife } from '../great';

export type GreatLook = 'thrown' | 'larger' | 'great';

/** A sink that lays everything `by` times as large about one point (the look `larger`: the keg's blast as a whole, made greater). */
function grown(sink: WorldSink, cx: number, cy: number, by: number): WorldSink {
  const o = Object.create(sink) as WorldSink;
  o.add = (shape, x, y, sx, sy, rot, colour, alpha, p0, p1) => sink.add(shape, cx + (x - cx) * by, cy + (y - cy) * by, sx * by, sy * by, rot, colour, alpha, p0, p1);
  o.picture = (frame, x, y, sx, sy, rot, tint, alpha, ax, ay, add, cutFoot) => sink.picture(frame, cx + (x - cx) * by, cy + (y - cy) * by, sx * by, sy * by, rot, tint, alpha, ax, ay, add, cutFoot);
  return o;
}

/**
 * THE GREAT BARREL'S BURST, three looks for the sheet (`b.ringL` the barrel's ring, `kegRingL` a keg's own ring):
 *   `thrown`: the game's own keg blast handed the barrel's ring as it stands today: the keg's pieces at their own
 *     size, thrown farther apart.
 *   `larger`: the keg's blast as a whole laid as many times larger as the barrel's ring is than a keg's.
 *   `great` (RULED: the game's own, src/world/effects/great.ts).
 */
export function greatBurst(sink: WorldSink, book: FrameBook, b: KegBurst, kegRingL: number, look: GreatLook): boolean {
  if (look === 'thrown') return kegBlast(sink, book, { ...b, ago: Math.round((b.ago / greatBurstLife(b.strikeTicks)) * kegBlastLife(b.strikeTicks)) });
  if (look === 'larger') return kegBlast(grown(sink, b.at.x, b.at.y, b.ringL / kegRingL), book, { ...b, ringL: kegRingL, ago: Math.round((b.ago / greatBurstLife(b.strikeTicks)) * kegBlastLife(b.strikeTicks)) });
  return greatBurstOfTheGame(sink, book, b);
}
