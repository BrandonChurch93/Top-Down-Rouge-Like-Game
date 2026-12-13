// A LONG HOLD TELLS ITS END IN THE ICE OF CODE ROUND A GIANT OR A BOSS: WITH MOTION ON IT SHAKES, as round every
// other held body. A row of the giants' painter's own, named to the lead on Dec 13, 2026, 8:40 AM MT (his gp245:
// "the shake of the code ice round a giant, a failing test first").
//
// WHY: kit/addenda/025-the-thaw-and-two-rules-for-a-mark.md l.30: "A long hold tells its end before it comes.
// ... Under Reduce Motion the telling is a still change and no shake." With motion on the telling is the shake
// (src/world/bodies/ice.ts, HOLD_END: "the ice trembles sideways as one piece and the body in it stands").
// On a book that holds no piece of the painted ice a giant's or a boss's painter lays no ice: it tells the box
// of its key, and the scene's item `frozen` after it lays the crystal of code whole round that box
// (./giants-in-ice.test.ts, case (5); the lead's gp244: "The code ice stays as ice.ts l.20 writes it"). That item
// wears no bit of Reduce Motion (kit/REQUESTS.md R104) and shakes its ice "only where the body's own painter
// said, in this picture, that motion is on (noteBody, `moves`)": "round a body whose painter says nothing of
// motion, the telling is the still change" (ice.ts, frozenMarkOf). The bit stands on the held living body's own
// item (src/contracts/world.ts, WorldFlags, reduceMotion: "on a held living body's item, the one that says
// `heldSince` and `heldUntil` ... A painter reads it and stills what it moves"). The bodies' painter of a
// regular reads it and says so (src/world/bodies/regular.ts, its noteBody), the lord's too (src/world/bodies/
// lord.ts); ../hold-end-scene.test.ts holds the item's half ("it trembles where the painter says motion is on").
// The two painters of a giant and of a boss (src/world/bodies/big/painter.ts, bigPainter; src/world/bodies/big/
// layered.ts, layeredPainter) said nothing of motion: READ on Dec 13, 2026, their noteBody ends at `within`.
// So with the option OFF the code ice round a held giant or boss told its long hold's end by the still change
// and never shook. This file is laid red on that; the cure is the one word in each painter.
//
// HOW: by hand, no ride, as ./giants-in-ice.test.ts: every line of the folder's list that is a giant's or a
// boss's, its painter on a book that holds no piece of the ice, its item held in a long hold's telling, then
// the scene's item `frozen` of it with the hold's two ticks, on one sink that writes down every shape and every
// picture. What the item should lay is asked of the bodies' own `layIce` round the box it lay round (ice.ts,
// icedBox), in the telling with motion, in the telling under Reduce Motion, and in no telling: the ice's look
// and its shake are the bodies builder's and are not read.
//
// WHAT IS HELD:
//  (1) with motion on (the body's item wears no bit of Reduce Motion): the item lays some ice, the bodies' ice
//      of the telling WITH MOTION round the box the ice lies round; that is not the still change and not the
//      calm ice;
//  (2) the guard, green before the cure and after it: where the body's item wears the bit, the item lays the
//      still change, and that is not the shake and not the calm ice.
// WHAT IT DOES NOT HOLD: that the box the ice lies round is the box the painter told and not the item's disc,
// and that the painter lays no ice of its own there (./giants-in-ice.test.ts, case (5)); the painted ice's telling (./giants-in-ice.test.ts, case (4): the painter lays it
// itself); the two named elites (./elite-in-ice.test.ts: their painter lays their ice on either book); how far
// and how often the ice goes (ice.ts, HOLD_END, the bodies builder's); the scene's listing of the item and its
// two ticks (../hold-end-scene.test.ts).
// No number of the game is typed: the box of the book and the share of the telling spent are a test's own,
// every time of the telling is read from ice.ts by its name, every body from the folder's list.
import { describe, expect, it } from 'vitest';
import type { WorldItem, WorldShape, WorldSink } from '../../../../src/contracts/world';
import { FLAG } from '../../../../src/world/index';
import type { BodyLine } from '../../../../src/world/bodies/index';
import { GIANT_BOAR_PART, LINES, WARCHIEF_PART } from '../../../../src/world/bodies/big/index';
import { partKeys } from '../../../../src/world/bodies/big/plan';
import { FROZEN_ITEM, GLASS, frozenMarkOf, holdEndAt, holdEndTimes, icedBox, layIce, noteBody } from '../../../../src/world/bodies/ice';
import type { HoldEnd } from '../../../../src/world/bodies/ice';
import type { FrameBook } from '../../../../src/world/bodies/regular';
import { withWord } from '../made';

/** The two forms: a giant's and a boss's, each read from a part of its kind. */
const FORMS: readonly string[] = [partKeys(GIANT_BOAR_PART).form, partKeys(WARCHIEF_PART).form];
/** Every line of the folder that is a giant's or a boss's. */
const BIG: readonly BodyLine[] = LINES.filter((l) => FORMS.includes(l.form));
// a list that held no giant or no boss would hold every case below of nothing
if (!FORMS.every((f) => BIG.some((l) => l.form === f))) throw new Error('giants-code-ice-end.test.ts: the folder\'s list holds no giant or no boss');
/** The picture's tick, and its id: a test's own. */
const NOW = 40, ID = 5;
const ICE_PART = `${GLASS.part}/`;
/** A key's box, in L: a test's own. */
const KEY = { wL: 1, hL: 2, ax: 0.5, ay: 1 };
/** A pack made before the ice was cut: it holds no piece of the painted ice. */
const code: FrameBook = (name) => (name.startsWith(ICE_PART) ? null : KEY);
/** How many parts of the telling, of which one is spent at the picture's tick: a test's own (the ice stands aside there: ice.ts, holdEndShiftL). */
const PARTS = 8;
const TELL = holdEndTimes().tellTicks;
/** A hold longer than an ordinary Freeze, in its telling at the picture's tick. */
const HOLD = { since: NOW - TELL, until: NOW + TELL - TELL / PARTS };

type Laid = readonly [unknown[], unknown[]];
/** A sink that writes down every shape and every picture laid. */
function sink(): { shapes: unknown[]; pics: unknown[]; sink: WorldSink } {
  const shapes: unknown[] = [], pics: unknown[] = [];
  return {
    shapes, pics,
    sink: withWord({
      now: NOW,
      add: (shape: WorldShape, x: number, y: number, sx: number, sy: number, rot: number, colour: number, alpha: number) => { shapes.push({ shape, x, y, sx, sy, rot, colour, alpha }); },
      picture: (frame: string, x: number, y: number, sx: number, sy: number, rot: number, tint: number, alpha: number) => { pics.push({ frame, x, y, sx, sy, rot, tint, alpha }); },
    } as WorldSink),
  };
}
const said = (line: BodyLine, facing: number): string => `${line.look} (${line.form}), looking ${facing}`;
const same = (a: Laid, b: Laid): boolean => JSON.stringify(a) === JSON.stringify(b);

/**
 * The body held in the telling of a long hold, painted on the book of code (`reduce`: the bit of Reduce Motion
 * on its item), then the scene's item `frozen` of it, which says the hold's two ticks and wears no such bit
 * (R104). Before it a body of another id is told, so that the box read is its painter's.
 * `mark`: what the item laid after it. `shake`, `still`, `calm`: the bodies' ice whole round the box the ice
 * lies round after both, in the telling with motion, in the telling under Reduce Motion, and in no telling.
 */
function held(line: BodyLine, facing: 1 | -1, reduce: boolean) {
  const s = sink();
  const it = { kind: 'enemy', id: ID, x: 3, y: 4, x2: 0, y2: 0, size: 0, size2: 0, angle: 0, arc: 0, facing, look: line.look, form: line.form, t: 0, value: 1, flags: FLAG.stunned | (reduce ? FLAG.reduceMotion : 0), heldSince: HOLD.since, heldUntil: HOLD.until } as WorldItem;
  noteBody(s.sink, ID + 1, 0, 0, 0, 0, 0);
  line.painter(code)(it, s.sink);
  const shapes = s.shapes.length, pics = s.pics.length;
  frozenMarkOf(code)({ ...it, kind: FROZEN_ITEM.kind, look: FROZEN_ITEM.look, form: FROZEN_ITEM.form, size: KEY.wL, flags: FLAG.stunned, stateSince: HOLD.since, until: HOLD.until } as WorldItem, s.sink);
  const mark: Laid = [s.shapes.slice(shapes), s.pics.slice(pics)];
  const round = icedBox(), back = facing < 0 ? 1 : -1;
  const bodies = (end: HoldEnd | null): Laid => {
    const b = sink();
    if (round !== null) layIce(b.sink, round.cx, round.cy, round.w, round.h, round.id, round.alpha, 'whole', code, back, end);
    return [b.shapes, b.pics];
  };
  return { mark, shake: bodies(holdEndAt(HOLD.since, HOLD.until, NOW, false)), still: bodies(holdEndAt(HOLD.since, HOLD.until, NOW, true)), calm: bodies(null) };
}

describe('a long hold tells its end in the ice of code round a giant or a boss (kit/addenda/025 l.30; ice.ts, frozenMarkOf, noteBody `moves`)', () => {
  it('(1) with motion on, the scene\'s item after it lays the bodies\' ice of the telling WITH MOTION round the box the ice lies round: not the still change, not the calm ice', () => {
    for (const line of BIG) for (const facing of [1, -1] as const) {
      const { mark, shake, still, calm } = held(line, facing, false);
      expect([mark[0].length > 0, same(mark, shake), same(mark, still), same(mark, calm)], said(line, facing)).toEqual([true, true, false, false]);
    }
  });

  it('(2) the guard, green before the cure and after it: where its item wears the bit of Reduce Motion the scene\'s item lays the still change: no shake, and not the calm ice', () => {
    for (const line of BIG) for (const facing of [1, -1] as const) {
      const { mark, shake, still, calm } = held(line, facing, true);
      expect([mark[0].length > 0, same(mark, still), same(mark, shake), same(mark, calm)], said(line, facing)).toEqual([true, true, false, false]);
    }
  });
});
