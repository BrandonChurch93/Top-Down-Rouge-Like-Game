// The Block Drop's ring, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'block'`): the sheet of
// the falling block's growing shadow (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "build each of
// yours red first on a dev lay that hands the word by hand, a sheet each ... the falling block's growing
// shadow (level 4)").
//
// The ring is card S2's (game-plan/ENEMIES-bosses.md l.442: "Landing ring of radius 1.6 L at the rider's
// position; the block's shadow grows inside it as the fill closes, 1.0 s. `skylord.drop.tell_s` = 1.0";
// l.443 "it flies to above the rider, hovers with heavy wingbeats"; l.444 "Strike, 0.15 s: the block lands.
// Heavy."), read by the same names of the data as the role reads them (src/sim/boss/skylord.ts, `drop`);
// laid as the role lays it (owner 'boss', the card's name and class, `once` false, about the place the
// rider stood on when it locked). No strength is written: the page hurts nobody.
//
// THE WORD BY HAND: no maker writes that a mark wears the block's shadow in a word the scene hands on, so
// the lay writes the painter's word (numbers.ts, DROP.word) into the rules' own field of a printed
// footprint (Hazard.mark; src/scenes/level/model.ts hands its kind to the item's `mark`). That word is no
// kind of the contract: the cast below is the hand. With `word` false the same ring carries none: the
// picture as the game draws it today.
//
// THE RIDER rides out of the ring (card S2, "What the rider does": leave it): straight to one side from the
// tell's first tick at his own speed by name, or stands where the ring locked on him (`stays`).
// THE SKYLORD'S BODY IS A STAND-IN: land 1's pack holds no picture of the Battlement Gargoyle, so a body of
// the pack stands in its place with the boss's radii, aloft (Enemy.pose 'air') over the ring's middle, where
// the role's goal is (skylord.ts, startDrop: "above the place the mark locked on"). The sheet says so on
// every still that shows it. It does not attack.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { kitCard, kitCardDurationS, kitCardNumber, kitNumber, settingNumber } from '../../../data/index';
import { addEnemy, addHazard } from '../../../sim/contract/index';
import type { DamageClass, Enemy, Hazard, HazardMark, State, Vec } from '../../../sim/contract/index';
import { DROP } from '../numbers';

/** The body that stands in for the Skylord's picture. */
const STAND_IN = 'enemy_la1_giant_gargoyle_hound';

export interface BlockCard { name: string; cls: DamageClass; radiusL: number; tellS: number; strikeS: number; blockR: number }

/** The card as the data holds it, by the names skylord.ts reads. */
export function blockCard(): BlockCard {
  return {
    name: kitCard(DROP.card).name,
    // Card S2, Strike (l.444): "the block lands. Heavy."
    cls: 'Heavy',
    radiusL: kitCardNumber(DROP.card, 'Tell', 'radius_L'),
    tellS: settingNumber('skylord.drop.tell_s'),
    strikeS: kitCardDurationS(DROP.card, 'Strike'),
    blockR: kitNumber(DROP.card, 'Strike', 'across_L') / 2,
  };
}

export interface BlockAsk {
  /** The ring's middle: where the rider stood when it locked. */
  spot: Vec;
  /** The tick of the still. */
  tick: number;
  /** In its strike's first tick; else in its tell. */
  live: boolean;
  /** The share of the tell that is run at the still (0 to 1). */
  share: number;
  /** A first loop's longer tell (ENEMIES-bosses.md l.146), by the data's name. */
  first: boolean;
  /** Whether the ring carries the painter's word. */
  word: boolean;
  /** The rider stands where the ring locked on him; else he rides out to the side `way` (a unit vector). */
  stays: boolean;
  way: Vec;
  /** The Skylord's stand-in hovers over the ring's middle. */
  aloft: boolean;
}

export interface BlockLaid { ring: Hazard | null; rider: Vec; body: Enemy | null }

/** Lay the ring, the rider and (asked) the stand-in aloft into a state. `ring` false: the rider and the body alone. */
export function layBlock(state: State, card: BlockCard, ask: BlockAsk, ring = true): BlockLaid {
  const hz = settingNumber('sim_step_hz');
  const tell = Math.max(1, Math.round((card.tellS + (ask.first ? settingNumber('boss_first_loop_extra_tell_s') : 0)) * hz));
  const share = ask.live ? 1 : ask.share > 0 ? (ask.share < 1 ? ask.share : 1) : 0;
  const run = Math.round(tell * share);
  const liveAt = ask.live ? ask.tick : ask.tick + (tell - run);
  const shape = { kind: 'circle', x: ask.spot.x, y: ask.spot.y, r: card.radiusL } as const;
  // The rider: on the spot at the lock, then out at his ride speed for the time the tell has run.
  const rode = ask.stays ? 0 : (settingNumber('knight_ride_speed_L_s') * run) / hz;
  const rider = { x: ask.spot.x + ask.way.x * rode, y: ask.spot.y + ask.way.y * rode };
  state.rider.pos = { ...rider };
  state.rider.prev = { ...rider };
  let body: Enemy | null = null;
  if (ask.aloft) {
    const hp = settingNumber('hp_light');
    body = addEnemy(state, {
      body: STAND_IN, role: 'Skylord', hpClass: 'Boss', form: 'giant', owner: 'boss',
      pos: { ...ask.spot }, prev: { ...ask.spot }, vel: { x: 0, y: 0 },
      radius: settingNumber('enemy_boss_body_radius_L'), hurtRadius: settingNumber('enemy_boss_hurt_radius_L'),
      hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: false, contactClass: 'Hit',
      slowMult: 1, stunUntil: 0, carriesGold: false, gone: false, status: {}, ai: {}, pose: 'air',
    });
  }
  const hazard = !ring ? null : addHazard(state, {
    ownerId: body ? body.id : -1, owner: 'boss', attack: card.name, class: card.cls, phase: ask.live ? 'live' : 'tell', shape,
    liveAt, endAt: liveAt + Math.max(1, Math.round(card.strikeS * hz)), tellAt: liveAt - tell, once: false, own: {},
    // Shown from the first tick of its tell (HazardMark.from, "the tick it shows from").
    ...(ask.word ? { mark: { kind: DROP.word, shape, from: liveAt - tell } as unknown as HazardMark } : {}),
  });
  return { ring: hazard, rider, body };
}
