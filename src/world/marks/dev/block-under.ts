// THE SHADOW UNDER THE WASH, a sheet's alone and nothing of the game, for the marks' dev page of a pack
// (dev/pack.ts, the lay `block` asked with `under`): the other place the falling block's shadow could lie
// among the mark's parts (numbers.ts, DROP, PICK 50: built ON the wash and under every line; here UNDER the
// wash too, so that no part of the mark is shaded at all), shown beside the built one so that the lead can
// rule with both before him.
//
// This page's painter stands on the line of every mark (dev/own-mark.ts): of an item that wears the word of
// the block it takes what the game's own painter lays, part for part, and hands the sink the shadow's parts
// (those of the contact shadow's colour) FIRST and all the others after them in their own order. Nothing
// is added, taken away or changed but the order: the wash goes through the sink's `wash` as it came (the one
// who shows the scene counts it), only later. Every other item goes to the game's painter as it came.
//
// AND THE OFFER, a sheet's alone and nothing of the game (`deeper`): while it is asked, the shadow's most
// strength, which the painter reads by name as the plan's contact shadow's (`contact_shadow_alpha_pct`), is
// held at OFFER's multiple of it for this page's pictures, after the approved pictures of the airdrop ring,
// whose blot is far darker than a body's contact shadow. No file of the game reads this one, and the
// strength stands as the data's again when it is asked off.
import type { WorldPainter, WorldShape, WorldSink } from '../../../contracts/world';
import { DROP, dropCard } from '../numbers';
import { overOwnMark } from './own-mark';

type Add = [WorldShape, number, number, number, number, number, number, number, number?, number?];

let on = false;
let built: WorldPainter | null = null;
let turned = 0;

const overMark: WorldPainter = (it, sink) => {
  const shade = dropCard();
  if (!on || it.mark !== DROP.word || !shade) { built!(it, sink); return; }
  const laid: { wash: boolean; part: Add }[] = [];
  const held = Object.create(sink) as WorldSink;
  held.add = (...part: Add): void => { laid.push({ wash: false, part }); };
  if (sink.wash) held.wash = (...part: Add): void => { laid.push({ wash: true, part }); };
  built!(it, held);
  const dark = laid.filter((p) => !p.wash && p.part[6] === shade.colour);
  if (dark.length > 0) turned++;
  for (const p of dark) sink.add(...p.part);
  for (const p of laid) {
    if (dark.includes(p)) continue;
    if (p.wash) sink.wash!(...p.part);
    else sink.add(...p.part);
  }
};

/** From now on lay the block's shadow under the wash (`false`: the game as built). To be called once the door was. */
export function shadeUnder(under: boolean): void {
  on = under;
  const own = overOwnMark(overMark);
  if (own !== null) built = own;
}

/** How many marks the page laid with the shadow first since it began. */
export const shadesTurned = (): number => turned;

/**
 * THE OFFER'S DEPARTURE FROM THE PLAN'S NUMBER, said once: the shadow's most strength so many times the
 * contact shadow's (`contact_shadow_alpha_pct`); its colour, its size, its growth and its soft rim are as built.
 */
export const OFFER = { deeper: 1.8 } as const;
let plain: number | null = null;

/** The shadow's most strength in this page's pictures from now on: the offer's, or the data's (false). */
export function shadeDeeper(deeper: boolean): void {
  const read = dropCard() as { full: number } | null;
  if (!read) return;
  if (plain === null) plain = read.full;
  read.full = deeper ? Math.min(1, plain * OFFER.deeper) : plain;
}
