// THE POWDER-BADGER KILLED WHILE HE HUNTS FOR THE RIDER HE HAS LOST (Hold Still), BY THE GAME'S OWN PAINTER OF HIM:
// the freeze of his death, and his fall after it.
//
// WHY: the boss roles builder's cure of the word `lost` (agent/boss-o3560-lost 7607ba2a, his mail of Dec 13, 2026,
// 4:20 AM MT, STATED; not in this tree) has the living item say `lost` from the tick he loses the rider to the
// last tick before the keg drops, with `until` the tick the keg drops. His line to this seat: "a Badger KILLED
// inside the hunt leaves a dead item whose diedIn is `lost`, with the phase's first tick and the tick the keg
// would have dropped; what src/world/bodies/big/big.ts draws for it ... was read to its end by nobody". The
// lead's question of that dead item (pr285, to the scene builder): "a dead item whose until is the end of a pose
// that then never comes ... nothing a player sees or hears at that death differs by it from a death outside
// the hunt and nothing waits on that tick".
// READ to its end on this tree (src/world/bodies/big/badger.ts, poseAt; ./big.ts, blowMoment, bigPoseAt, blowOf):
// through the freeze the dead item's word is read as the living item's and the hunt's own clip is read by the
// tick it ends less the tick of the blow; after the freeze no word and no `until` of a dead item is read but
// under the bit `open`, which a death in the hunt does not say. This file measures that reading.
// WHAT STOOD: ./freeze-still.test.ts holds the freeze of a death in the tell, the strike or the recovery of a
// card, and of a death with no word; ./badger.test.ts holds the living hunt. A death in a word of a body's own
// (`lost`) was held by no test.
//
// HOW: the painter the game installs for him (./index.ts, LINES), on a book of the test's own that answers every
// frame, in both of his forms. The dead item is laid by hand as the contract has the scene say it
// (src/contracts/world.ts, `state`: "the dead item of a body of a fight ... says `diedIn`, the word of `state`
// its living item said at the last tick the scene saw it alive, and with it `stateSince`, `until` and `card` as
// that item said them"; no `state`, no bit `open`): `diedIn` the word `lost`, `stateSince` a tick before the
// loss (the phase's first tick, by his mail), `until` the tick the keg would have dropped. Killed on every tick
// of the hunt, of the hunt as long as his clips say it and of the longer one of the first loop, under three aims.
//
// WHAT IS HELD:
//  (1) killed on the ticks of a hunt, one after another, the freeze shows every key of the hunt in its order
//      (the plain form's by their names);
//  (2) on the tick of the blow the dead item is laid as the living item, hit on that tick, was laid on it: the
//      same pictures and shapes in the same order, each at its place, its size, its turn, its tint and its strength;
//  (3) on every tick of the freeze, and between two, it is laid as on the tick of the blow;
//  (4) from the freeze's end to past the fall's end and past the tick the keg would have dropped, at every tick
//      and between two, it is laid as the dead item of a Badger killed with no word is laid: the fall of a death
//      outside the hunt, and nothing waits on that tick; and on the fall's first tick something is laid.
// WHAT IT DOES NOT HOLD: that the scene lays this item so (the scene's; the cure is not in this tree); the real
// loop (the ride of ./badger-lost.test.ts on a cut that holds both heads waits for the round after the tenth,
// K1's word of Dec 13, 2026, 4:24 AM MT); the keg he held and its ring, the fuse's sound, the bar and the marks
// (not this painter's); how the freeze and the fall LOOK (no picture is read: a look on a built page is owed).
// Every tick is read by name from his clips; an angle typed here is the test's own asking, no number of the game.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldSink } from '../../../../src/contracts/world';
import type { FrameBook, FrameFacts } from '../../../../src/world/bodies/regular';
import { BADGER_PART, badgerBody } from '../../../../src/world/bodies/big/badger';
import { STRONGER_PICTURE } from '../../../../src/world/bodies/big/big';
import type { BigMoment } from '../../../../src/world/bodies/big/big';
import { LINES } from '../../../../src/world/bodies/big/index';
import { partKeys } from '../../../../src/world/bodies/big/plan';

/** A frame of the test: every picture of his part, and the shadow, answer it (as ./freeze-still.test.ts). */
const FACTS: FrameFacts = { wL: 2, hL: 3, ax: 0.5, ay: 0.875 };
const book: FrameBook = () => FACTS;
const body = badgerBody(), clips = body.clips, times = clips.times;
const keys = partKeys(BADGER_PART);
const paint = LINES.find((l) => l.look === keys.look && l.form === keys.form)!.painter(book);

/** The word of the hunt (./badger.ts, LOST) and the card he plays in it, the Keg Lob (./badger.test.ts lays the living hunt so). */
const LOST = 'lost', CARD = 'Bo1';
/** The tick he loses the rider on, far from 0, and the ticks his phase had run before it. The test's own, no number of the game. */
const LOST_AT = 7000, PHASE_BEFORE = 9;
/** The share between two ticks asked, and the ticks asked past the last of the fall and of the keg's tick. The test's own. */
const BETWEEN = 1 / 2, PAST = 3;
const deg = (d: number): number => (d * Math.PI) / 180;
/** The aims asked, each with the side the scene has turned the body to (as ./freeze-still.test.ts). */
const AIMS: readonly (readonly [number, number])[] = [[deg(25), 1], [deg(-40), 1], [Math.PI - deg(25), -1]];
/** His two forms: what the item says of its picture (./big.ts, STRONGER_PICTURE; none for the plain one). */
const FORMS: readonly (readonly [string, number | undefined])[] = [['the plain form', undefined], ['the stronger form', STRONGER_PICTURE]];
/** The hunts asked, in ticks: as long as his clips say it, and the longer one of the first loop's longer tell. */
const HUNTS: readonly number[] = [clips.own![LOST]!.clip.ticks, clips.own![LOST]!.clip.ticks + times.extraTell];

const item = (over: Record<string, unknown>): WorldItem => ({ kind: 'enemy', id: 0, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing: 1, look: keys.look, form: keys.form, t: 0, value: 1, flags: 0, speed: 0, since: 0, ...over } as unknown as WorldItem);
/** What an item of the hunt says of its clock: the phase's first tick, the tick the keg drops, the card. */
const clock = (hunt: number): Record<string, unknown> => ({ card: CARD, stateSince: LOST_AT - PHASE_BEFORE, until: LOST_AT + hunt });
/** Everything the painter lays of an item at a moment, in its order: pictures and shapes, each with all it was laid by. */
function laidBy(it: WorldItem, now: number): string {
  const laid: string[] = [];
  const push = (kind: string) => (...all: unknown[]): void => { laid.push(`${kind} ${JSON.stringify(all)}`); };
  paint(it, { now, flashing: 'on', add: push('add'), picture: push('picture'), shapeOf: push('shapeOf') } as unknown as WorldSink);
  return JSON.stringify(laid);
}
/** The first few of a list of faults, and how many there are: a red names its cases without a wall of them. */
const told = (moved: readonly string[]): { n: number; first: readonly string[] } => ({ n: moved.length, first: moved.slice(0, 6) });

describe('the Powder-Badger killed while he hunts for the rider he has lost, by the game\'s own painter', () => {
  it.each(FORMS.map(([name, picture]) => [name, picture] as const))('%s: the freeze holds the hunt\'s key of the tick he died, laid as he lived on it, and he falls as one killed outside the hunt', (_name, picture) => {
    const shown: string[] = [], blow: string[] = [], freeze: string[] = [], fall: string[] = [];
    let falls = 0, begins = 0, begun = 0;
    for (const hunt of HUNTS) for (let died = LOST_AT; died < LOST_AT + hunt; died++) {
      // the freeze's key, tick for tick of the first hunt (the pose alone, by his body's own word of it)
      if (hunt === HUNTS[0]) {
        const frame = body.poseAt!({ id: 0, open: false, speed: 0, picture, diedIn: LOST, ...clock(hunt), hitAt: died, deadAt: died } as BigMoment, died).frame;
        if (shown[shown.length - 1] !== frame) shown.push(frame);
      }
      for (const [angle, facing] of AIMS) {
        const where = `a hunt of ${hunt} ticks, died ${died - LOST_AT} ticks in, aim ${angle.toFixed(3)} facing ${facing}`;
        const aim = { picture, angle, facing, hitAt: died };
        const living = item({ ...aim, state: LOST, ...clock(hunt) });
        const dead = item({ ...aim, diedIn: LOST, ...clock(hunt), deadAt: died });
        const plain = item({ ...aim, deadAt: died });
        const first = laidBy(dead, died);
        if (first !== laidBy(living, died)) blow.push(where);
        for (let now = died; now < died + times.deathHitstop; now++) for (const at of [now, now + BETWEEN]) {
          if (at > died && at < died + times.deathHitstop && laidBy(dead, at) !== first) freeze.push(`${where}, ${at - died} ticks into the freeze`);
        }
        const from = died + times.deathHitstop, to = Math.max(from + times.deathFall, LOST_AT + hunt) + PAST;
        begins += 1;
        if (laidBy(dead, from) !== JSON.stringify([])) begun += 1;
        for (let now = from; now < to; now++) for (const at of [now, now + BETWEEN]) {
          if (laidBy(dead, at) !== laidBy(plain, at)) fall.push(`${where}, ${at - died} ticks after the blow (the keg's tick ${LOST_AT + hunt - died} after it)`);
          falls += 1;
        }
      }
    }
    const named = Array.from({ length: keys.clips.hunt! }, (_, k) => `hunt-${k + 1}`);
    expect(picture === undefined ? shown : shown.length, 'the keys the freeze shows, killed on the ticks of a hunt one after another').toEqual(picture === undefined ? named : named.length);
    expect(told(blow), 'the tick of the blow against the living item on it').toEqual(told([]));
    expect(told(freeze), 'the ticks of the freeze, and between two, against the tick of the blow').toEqual(told([]));
    expect([told(fall), falls > 0, begun], 'after the freeze against the dead item with no word; whether any was asked; the falls that lay something on their first tick').toEqual([told([]), true, begins]);
  });
});
