// The caltrop patches of a Fall Back, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'patch'`):
// the sheet of the striped lingering patch (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "build
// each of yours red first on a dev lay that hands the word by hand, a sheet each ... the caltrop patch's
// stripes (the Quarrelmaster, level 2)").
//
// The patches are card M3's (game-plan/ENEMIES-bosses.md l.336 to l.338: "four Landing rings (FX6-7, way B)
// of radius 0.7 L in a row ... the next three 1.4 L apart toward the rider, filling in 0.9 s"; "the caltrops
// land in the four rings and stay as sharp ground for 3.0 s, drawn as a striped mark. Each ring touched is a
// Graze, at most once a second"), read by the same names of the data as the role reads them
// (src/sim/boss/marksman.ts, marksmanKit, `fallback`); laid as the role lays them (l.707: owner 'boss', the
// card's name and class, `once` false) and made one group of lingering ground as role.ts's `lingering`
// makes them. No Quarrelmaster stands here (ownerId -1) and no strength is written: the page hurts nobody.
//
// THE WORD BY HAND: no maker writes that a mark is lingering ground in a word the scene hands on, so the
// lay writes the painter's word (numbers.ts, PATCH.word) into the rules' own field of a printed footprint
// (Hazard.mark; src/scenes/level/model.ts hands its kind to the item's `mark`). That word is no kind of the
// contract: the cast below is the hand. With `word` false the same patches carry none: the picture as the
// game draws them today.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { kitCard, kitCardNumber, kitNumber, settingNumber } from '../../../data/index';
import { addHazard } from '../../../sim/contract/index';
import type { DamageClass, Hazard, HazardMark, State, Vec } from '../../../sim/contract/index';
import { PATCH } from '../numbers';

/** The card of the patches among the kit cards (the Marksman's Fall Back). */
export const PATCH_CARD = 'M3';

export interface PatchCard { name: string; cls: DamageClass; count: number; radiusL: number; spacingL: number; tellS: number; lifeS: number; everyS: number }

/** The card as the data holds it, by the names marksman.ts reads. */
export function patchCard(): PatchCard {
  return {
    name: kitCard(PATCH_CARD).name,
    // Card M3, Strike (l.338): "Each ring touched is a Graze".
    cls: 'Graze',
    count: kitNumber(PATCH_CARD, 'Tell', 'count'),
    radiusL: kitCardNumber(PATCH_CARD, 'Tell', 'radius_L'),
    spacingL: kitNumber(PATCH_CARD, 'Tell', 'apart_L'),
    tellS: settingNumber('marksman.fallback.tell_s'),
    lifeS: kitCardNumber(PATCH_CARD, 'Strike', 'for_s'),
    everyS: settingNumber('lingering_ground_every_s'),
  };
}

/** The middles of the row: the first at `from`, the next each the card's spacing on along the way `dir`. */
export function patchRow(card: PatchCard, from: Vec, dir: number): Vec[] {
  const out: Vec[] = [];
  for (let k = 0; k < card.count; k++) out.push({ x: from.x + Math.cos(dir) * k * card.spacingL, y: from.y + Math.sin(dir) * k * card.spacingL });
  return out;
}

/**
 * Lay the row into a state at the tick `tick`. `live` false: in their tell, half run. `live` true: live,
 * the share `spent` of their time gone at that tick. `word`: whether each carries the painter's word.
 */
export function layPatches(state: State, card: PatchCard, row: readonly Vec[], tick: number, live: boolean, spent: number, word: boolean): Hazard[] {
  const hz = settingNumber('sim_step_hz');
  const tell = Math.max(1, Math.round(card.tellS * hz));
  const life = Math.max(1, Math.round(card.lifeS * hz));
  const liveAt = live ? tick - Math.round(life * spent) : tick + Math.round(tell / 2);
  const every = Math.max(1, Math.round(card.everyS * hz));
  const out = row.map((p) => {
    const shape = { kind: 'circle', x: p.x, y: p.y, r: card.radiusL } as const;
    return addHazard(state, {
      ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: live ? 'live' : 'tell', shape,
      liveAt, endAt: liveAt + life, tellAt: liveAt - tell, once: false, own: {},
      // Shown from the first tick of its tell (HazardMark.from, "the tick it shows from").
      ...(word ? { mark: { kind: PATCH.word, shape, from: liveAt - tell } as unknown as HazardMark } : {}),
    });
  });
  // role.ts, lingering: one group, landing again at most once in lingering_ground_every_s.
  for (const h of out) { h.group = out[0]!.id; h.again = { every }; }
  return out;
}
