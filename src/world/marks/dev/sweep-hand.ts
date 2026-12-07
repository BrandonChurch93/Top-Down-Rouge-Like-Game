// A SWEPT CONE'S EDGE BY HAND, for the marks' dev page of a pack (dev/pack.ts, the lay `sweep`): the sheet of
// Castellan Vane's two swept cones (the mapper's row O1474; the lead's ruling of Dec 5, 2026, 3:56 AM MT,
// point 3: "a dev lay that hands the word by hand").
//
// No builder says which cone is swept, nor which way (the rules know it: src/sim/boss/lords/vane.ts; no word
// of it reaches the scene), so this page's painter stands on the line of every mark (dev/own-mark.ts) and
// hands the game's own painter each cone in its tell (and, asked so, in its strike) with the word of the painter's sweep (numbers.ts,
// SWEEP: with the state's growing angle or against it, in the look the lever names or in a look asked by
// name). The item the scene lists a second time for the mark's pale line (`line`) and every other item go to
// the game's painter as they came. No file of the game reads this one.
import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { ORDER_NOTCH, REDUCE_MOTION_BIT, SWEEP } from '../numbers';
import { overOwnMark } from './own-mark';

/** The looks a sheet asks by name: of a swept edge `bare` or `filled`; of a beam's stripe `full`, `soft` or `softer` (numbers.ts, SWEEP.stripeOf). */
export type SweepLook = 'bare' | 'filled' | 'full' | 'soft' | 'softer';

let word: string | null = null;
/** The cone's whole angle, where its strike is handed as the whole fan with the part crossed beside it; else 0. */
let full = 0;
let turned: 1 | -1 = 1;
/** Of a beam's cone: the beam's breadth in L and, in its strike, its middle line; else null. */
let beam: { wide: number; line: number | null } | null = null;
/** Of a reverse cone with a disk (A6): the word is the head's; in its strike the head's wedge (null: before it enters, or the strike goes as the game hands it today). */
let headed = false;
let head: { angle: number; arc: number } | null = null;
/** The words of the order notches a disk and a cone are handed in their tell (A6: one the disk, two the sweep); null: none. */
let notched: { disk: string; cone: string } | null = null;
let reduce = false;
let built: WorldPainter | null = null;
let handed = 0;

/** An item as the page hands it to the painter (itself where it goes as it came), and whether it counts as a cone handed with the word. */
function swept(it: WorldItem): { to: WorldItem; counts: boolean } {
  if (word !== null && headed && it.form === 'tell' && !it.line && it.look.startsWith('circle')) {
    // The disk of a card with notches: its own notch (ENEMIES-lords.md l.531: "One notch marks the disk, two the sweep").
    return { to: notched === null ? it : { ...it, mark: notched.disk } as WorldItem, counts: false };
  }
  if (word !== null && headed && head !== null && it.form === 'live' && it.look.startsWith('sector')) {
    // A head's strike: the item is the WHOLE fan as locked (the lay keeps it so) and the head's wedge rides beside it as `part`.
    return { to: { ...it, mark: word, part: head } as unknown as WorldItem, counts: !it.line };
  }
  if (word !== null && it.form === 'tell' && !it.line && it.look.startsWith('sector')) {
    return { to: { ...it, mark: notched === null ? word : `${word}.${notched.cone}`, flags: reduce ? it.flags | REDUCE_MOTION_BIT : it.flags, ...(beam ? { part: { wide: beam.wide } } : {}) } as WorldItem, counts: true };
  }
  if (word !== null && beam !== null && beam.line !== null && it.form === 'live' && it.look.startsWith('sector')) {
    // A beam's strike as the request asks it of the rules and the scene (the report, MARKS 50): the item is
    // the WHOLE fan as locked, and beside it the beam's breadth and the middle line the rules hold it at.
    return { to: { ...it, mark: word, part: { wide: beam.wide, angle: beam.line } } as unknown as WorldItem, counts: !it.line };
  }
  if (word !== null && full > 0 && it.form === 'live' && it.look.startsWith('sector')) {
    // The strike as the two request lines ask it of the rules and the scene (kit/REQUESTS.md, R-SWEEP-1 and
    // R-SWEEP-2 of Dec 6, 2026): the item is the WHOLE fan as locked, and the live fan the rules hold (cards.ts,
    // fanCard: from the side the blade entered at to its leading edge) rides beside it as `part`. Both of the
    // scene's two items of the mark (the second, `line`, is its pale edge) are handed so.
    return { to: { ...it, angle: it.angle + turned * (full / 2 - it.arc), arc: full / 2, mark: word, part: { angle: it.angle, arc: it.arc } } as WorldItem, counts: !it.line };
  }
  return { to: it, counts: false };
}

/** An item as this page's view of a swept cone hands it to the painter: for another view of the page that stands on the line in its place (dev/spent-hand.ts). */
export const sweptAs = (it: WorldItem): WorldItem => swept(it).to;

const over: WorldPainter = (it, sink) => {
  if (built === null) return;
  const { to, counts } = swept(it);
  if (counts) handed++;
  built(to, sink);
};

/**
 * From now on hand every cone in its tell the word of the sweep (`turn` null: the game as built, the
 * crescent): `turn` 1 with the state's growing angle, -1 against it; `look` by its name, the lever's where
 * it is left out. `more.full`: the cone's whole angle in radians; given, the cone's STRIKE is handed as the
 * whole fan with the word and the part crossed beside it (left out: the strike goes as the game hands it
 * today). `more.reduce`: the cone's tell is handed with Reduce Motion's bit.
 * `more.beam`: the cone is one only a beam hurts in: its breadth in L and, where its strike is handed with
 * the word, the beam's middle line then (null: the strike goes as the game hands it today); the word is the
 * beam's and no look is read. `more.strike`: the look of the strike asked by name after the other words
 * (numbers.ts, SWEEP.asKept: the tell's last fill kept on the whole fan and the part crossed at full over
 * it; SWEEP.asCrossed: the look of today); left out, the lever's (SWEEP.strikeInGame). Not read of a beam
 * nor of a head. To be called once the door was, and after the page's other views of a mark.
 */
export function sweepsOver(turn: 1 | -1 | null, look?: SweepLook, more: { full?: number; reduce?: boolean; beam?: { wide: number; line: number | null }; head?: { angle: number; arc: number } | null; notches?: boolean; strike?: 'kept' | 'crossed' } = {}): void {
  headed = turn !== null && more.head !== undefined;
  head = headed ? more.head ?? null : null;
  notched = headed && more.notches === true ? { disk: `${ORDER_NOTCH.word}.one`, cone: `${ORDER_NOTCH.word}.two` } : null;
  full = turn !== null && more.full !== undefined && more.full > 0 && !more.beam && !headed ? more.full : 0;
  beam = turn !== null && more.beam ? more.beam : null;
  reduce = more.reduce === true;
  if (turn === null) {
    word = null;
    return;
  }
  turned = turn;
  const parts: string[] = [SWEEP.word];
  if (turn === -1) parts.push(SWEEP.asAgainst);
  if (beam) {
    // A beam's word, and after it the look of its stripe where one is asked by name (any other: the game's, numbers.ts, SWEEP.stripeInGame).
    parts.push(SWEEP.asBeam);
    if (look === 'full') parts.push(SWEEP.asFull);
    else if (look === 'soft') parts.push(SWEEP.asSoft);
    else if (look === 'softer') parts.push(SWEEP.asSofter);
  } else if (look === 'bare') parts.push(SWEEP.asBare);
  else if (look === 'filled') parts.push(SWEEP.asFilled);
  else if (look !== undefined) throw new Error(`There is no look of the swept edge named "${String(look)}": bare, filled`);
  if (!beam && !headed && more.strike === 'kept') parts.push(SWEEP.asKept);
  else if (!beam && !headed && more.strike === 'crossed') parts.push(SWEEP.asCrossed);
  // `more.head` (A6): the word of the head; `more.notches`: its disk and its cone are handed their notches.
  if (headed) parts.push(SWEEP.asHead);
  word = parts.join('.');
  const own = overOwnMark(over);
  if (own !== null) built = own;
}

/** How many cones the page handed with the word since it began. */
export const sweepsHanded = (): number => handed;
