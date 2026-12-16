// A HIT FOE CUT IN ITS STATES FOR ONE SHEET (row O2983 (b), Dec 13, 2026). THE LEAD'S fx187 of Dec 13, 2026, 11:03 AM MT, (4)(d): "THE SHEET BEFORE
// ANYTHING IS LAID, for my eye: whether a hit still reads as a hit I rule on the picture, not on the figure. At the games own size, computer and upright
// phone: the whole white beside the found share and beside reduced as built; ONE lone foe at a hit on the palest paving and on the darkest floor, a pale
// body and a dark body, a regular and an elite; and the crowd of the measured second, before beside after"; and his fx188 of 11:17 AM MT: "ADD one more
// lone foe: a body of the form captain (the Ironclad Captain)".
//
// A helper of the dev page and of the stills tool (`--hits`; dev.ts, hitsShownAs, foesDrawn). NOTHING OF THE GAME READS IT AND IT TURNS NO LOOK. The
// how `white@<share>` of calmKinds is said once for a run (dev.ts: "a run is of one saying"), so a sheet of three states of ONE step would cost three
// rides of the stored ride; here the state is asked at each call of the painter, so one ride cuts them all at the very step.
//
// THE STATES of a body's painter under this helper: `game`, the game's own painter with the very item and sink (the whole white under Flashing on);
// `none`, the body as if no hit had just landed on it (the bits FLAG.flash and FLAG.hitTint taken off a copy of its item, as calmKinds' `noflash`: the
// control that shows the body under the white); `share`, the white of its hit at a share of itself (./white.ts, whiteAt: a capped form and every body
// under reduced and off as they are). REDUCED IS NOT A STATE OF THIS FILE: the scene is told the word as the app tells it (dev.ts, sceneMotion).
// A STAND-IN BODY may be laid in a foe's place (HitStand below), for the panel the lead's fx188 names as laid by a tool.
// It holds no number of the game: the share is the caller's, a stand-in's size the page's.

import type { WorldItem, WorldPainter } from '../../../contracts/world';
import { FLAG } from '../../index';
import { whiteAt } from './white';

export const HIT_STATES = ['game', 'none', 'share'] as const;
export type HitState = (typeof HIT_STATES)[number];
/**
 * A STAND-IN BODY (the lead's fx188: "If no stored ride brings a captain to a hit, do not ride a new one for it: lay him by your tool word, say so on the
 * sheet in plain words, and name the panel as laid by a tool"): the foe of the id `id` is laid by `paint`, another body's own painter, handed `shown(item)`,
 * a copy of its item made by the page (that body's look, form and size, the hit's bit on). Every other foe as it is. NOT THE RULES: no such body stands there.
 */
export interface HitStand { readonly id: number; readonly paint: WorldPainter; readonly shown: (item: WorldItem) => WorldItem }
/** What the page asks of the bodies' painters now: the state, the share of the state `share`, and a stand-in body where one is laid. */
export interface HitsWord { readonly state: HitState; readonly share: number; readonly stand?: HitStand }

/** The game's own painter of a body, laid by the state the word names AT EACH CALL (the word is asked anew every time the painter is called). */
export function hitsAs(game: WorldPainter, word: () => HitsWord): WorldPainter {
  const shared = new Map<WorldPainter, Map<number, WorldPainter>>();
  return (handed, sink) => {
    const w = word();
    const stands = w.stand !== undefined && w.stand.id === handed.id;
    const item = stands ? w.stand!.shown(handed) : handed, paint = stands ? w.stand!.paint : game;
    if (w.state === 'none') { paint({ ...item, flags: item.flags & ~(FLAG.flash | FLAG.hitTint) }, sink); return; }
    if (w.state === 'share') {
      let of = shared.get(paint);
      if (!of) shared.set(paint, of = new Map());
      let at = of.get(w.share);
      if (!at) of.set(w.share, at = whiteAt(paint, w.share));
      at(item, sink);
      return;
    }
    paint(item, sink);
  };
}

/** A foe of a drawn picture's list: the scene's own item of it, read. `hit`: it wears the hit's bit. `near`: how many other foes of the list stand within the reach asked. */
export interface FoeDrawn { readonly id: number; readonly look: string; readonly form: string; readonly x: number; readonly y: number; readonly size: number; readonly hit: boolean; readonly near: number }

/** The foes of a list (the items of the kind `enemy`), each with the count of the others whose place lies within `nearL` of its own. The list is read, not touched. */
export function foesOf(out: readonly WorldItem[], nearL: number): FoeDrawn[] {
  const foes = out.filter((it) => it.kind === 'enemy');
  return foes.map((f) => ({
    id: f.id, look: f.look, form: f.form, x: f.x, y: f.y, size: f.size, hit: (f.flags & FLAG.flash) !== 0,
    near: foes.filter((o) => o !== f && Math.hypot(o.x - f.x, o.y - f.y) <= nearL).length,
  }));
}

/**
 * The lone foe at a hit to cut next, or null: the first of the list that wears the hit's bit, has no other foe near, and is of a form still wanted and
 * of a look not cut yet for that form. `want`: by form, how many looks are wanted; `taken`: by form, the looks already cut.
 */
export function nextLone(foes: readonly FoeDrawn[], want: Readonly<Record<string, number>>, taken: Readonly<Record<string, readonly string[]>>): FoeDrawn | null {
  for (const f of foes) {
    if (!f.hit || f.near !== 0) continue;
    const had = taken[f.form] ?? [];
    if (had.length >= (want[f.form] ?? 0) || had.includes(f.look)) continue;
    return f;
  }
  return null;
}
