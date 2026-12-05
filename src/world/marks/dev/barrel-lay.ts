// The Great Barrel's ring, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'barrel'`): the sheet
// of its three fuse marks (the lead's rulings of Dec 5, 2026, 3:56 AM MT, point 3: "build each of yours red
// first on a dev lay that hands the word by hand, a sheet each ... the Great Barrel's three fuse marks and
// its states", and 4:49 AM MT: "NEXT: YES, the Great Barrel's three fuse marks and states").
//
// The ring is card Bo4's (game-plan/ENEMIES-bosses.md l.409: "one Landing ring of radius 3.5 L around the
// spot where the barrel is set; three fuse marks on its rim burn down one after another, 0.8 s each, so the
// rider can count (`bombardier.barrel.tell_s` = 2.4)"; l.411 "Strike, 0.2 s: the barrel bursts. Heavy."),
// read by the same names of the data as the role reads them (src/sim/boss/bombardier.ts, `barrel`); laid as
// the role lays a blast (owner 'boss', the card's name and class, `once`). No Bombardier and no barrel
// stand here (ownerId -1; the barrel's picture is not made) and no strength is written: the page hurts nobody.
//
// THE WORD BY HAND: no maker writes that a mark wears fuse marks in a word the scene hands on, so the lay
// writes the painter's word (numbers.ts, FUSE.word) into the rules' own field of a printed footprint
// (Hazard.mark; src/scenes/level/model.ts hands its kind to the item's `mark`). That word is no kind of the
// contract: the cast below is the hand. With `word` false the same ring carries none: the picture as the
// game draws it today.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { kitCard, kitCardDurationS, kitCardNumber, kitNumber, settingNumber } from '../../../data/index';
import { addHazard } from '../../../sim/contract/index';
import type { DamageClass, Hazard, HazardMark, State, Vec } from '../../../sim/contract/index';
import { FUSE } from '../numbers';

export interface BarrelCard { name: string; cls: DamageClass; radiusL: number; tellS: number; strikeS: number; marks: number; markS: number }

/** The card as the data holds it, by the names bombardier.ts reads. */
export function barrelCard(): BarrelCard {
  return {
    name: kitCard(FUSE.card).name,
    // Card Bo4, Strike (l.411): "the barrel bursts. Heavy."
    cls: 'Heavy',
    radiusL: kitCardNumber(FUSE.card, 'Tell', 'radius_L'),
    tellS: settingNumber('bombardier.barrel.tell_s'),
    strikeS: kitCardDurationS(FUSE.card, 'Strike'),
    marks: kitNumber(FUSE.card, 'Tell', 'count'),
    markS: kitCardNumber(FUSE.card, 'Tell', 'time_s'),
  };
}

/**
 * Lay the ring about `spot` into a state at the tick `tick`. `live` false: in its tell, with the time of
 * `left` fuse marks still to run at that tick (more than the card counts: a first loop's longer tell, the
 * tell that much longer). `live` true: its strike's first tick. `word`: whether it carries the painter's word.
 */
export function layBarrel(state: State, card: BarrelCard, spot: Vec, tick: number, live: boolean, left: number, word: boolean): Hazard {
  const hz = settingNumber('sim_step_hz');
  const each = Math.max(1, Math.round(card.markS * hz));
  const tell = Math.max(Math.round(card.tellS * hz), Math.round(left * each), 1);
  const liveAt = live ? tick : tick + Math.round(left * each);
  const shape = { kind: 'circle', x: spot.x, y: spot.y, r: card.radiusL } as const;
  return addHazard(state, {
    ownerId: -1, owner: 'boss', attack: card.name, class: card.cls, phase: live ? 'live' : 'tell', shape,
    liveAt, endAt: liveAt + Math.max(1, Math.round(card.strikeS * hz)), tellAt: liveAt - tell, once: true, own: {},
    // Shown from the first tick of its tell (HazardMark.from, "the tick it shows from").
    ...(word ? { mark: { kind: FUSE.word, shape, from: liveAt - tell } as unknown as HazardMark } : {}),
  });
}
