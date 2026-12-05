// A boss's call and its entry marks, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'entry'`):
// the sheet of the entry marks (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "build each of yours
// red first on a dev lay that hands the word by hand, a sheet each ... the entry marks of Call to Arms and
// Rookery Call").
//
// CALL TO ARMS (game-plan/ENEMIES-bosses.md, card W1, l.490: "entry marks (dashed grey circles, not the danger
// colour) at four points of the ring, at least 2 L from the rider, for 1.0 s") and ROOKERY CALL (card S3,
// l.453: "Edge markers show where the helpers will enter"), each by the names of the data its role reads
// (src/sim/boss/warlord.ts, `call`; src/sim/boss/skylord.ts, `call`) and laid as the role lays it: the
// fight's locked ring, the marks evenly round the ring wall, the first half a step round from the role's aim
// (the Warlord's: the line from the ring's middle to the rider, a mark nearer him than the card's length left
// out; the Skylord's: the line from itself to the rider), kept in the role's own bag under its key
// (`marks`), and the Rookery Call's Shockwave ring a danger mark of the boss's in its tell.
//
// THE BOSS'S BODY IS A STAND-IN: land 1's pack holds no picture of the Skull-Banner Warchief nor of the
// Battlement Gargoyle, so a body of the pack stands in its place with a boss's radii (the sheet says so on
// every still that shows it). It does not attack and the page hurts nobody. The standard is not here.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { kitCard, kitCardDurationS, kitCardNumber, kitNumber, settingNumber } from '../../../data/index';
import { addEnemy, addHazard } from '../../../sim/contract/index';
import type { BossFight, DamageClass, Enemy, Json, State, Vec } from '../../../sim/contract/index';
import { SKYLORD_KEY } from '../../../sim/boss/skylord';
import { WARLORD_KEY } from '../../../sim/boss/warlord';

export type CallOf = 'arms' | 'rookery';

/** The card's name in the data (src/data/levels.json, `cardName`), the role's key and the body that stands in. */
const WHO = {
  arms: { card: 'Skull-Banner Warchief', role: 'Warlord', key: WARLORD_KEY, standIn: 'enemy_la1_giant_boar_raider' },
  rookery: { card: 'Battlement Gargoyle', role: 'Skylord', key: SKYLORD_KEY, standIn: 'enemy_la1_giant_gargoyle_hound' },
} as const;

export interface CallCard {
  of: CallOf;
  name: string;
  marks: number;
  /** The length a mark keeps from the rider (W1 alone). */
  clearL: number;
  tellS: number;
  strikeS: number;
  /** The Shockwave ring's reach from the boss (S3 alone), and its class. */
  ringL: number;
  cls: DamageClass;
}

/** The card as the data holds it, by the names its role reads. */
export function callCard(of: CallOf): CallCard {
  if (of === 'arms') {
    return {
      of, name: kitCard('W1').name, marks: kitNumber('W1', 'Tell', 'count'), clearL: kitNumber('W1', 'Tell', 'clear_L'),
      // Card W1's Strike names no time (the guards step in): the lay's strike is its one tick.
      tellS: kitCardNumber('W1', 'Tell', 'time_s'), strikeS: 0, ringL: 0, cls: 'Graze',
    };
  }
  return {
    of, name: kitCard('S3').name, marks: kitNumber('S3', 'Strike', 'count'), clearL: 0,
    tellS: settingNumber('skylord.call.tell_s'), strikeS: kitCardDurationS('S3', 'Strike'),
    // Card S3, Strike (l.455): "inside it the knight takes a Graze and is not moved".
    ringL: kitCardNumber('S3', 'Strike', 'to_L'), cls: 'Graze',
  };
}

export interface CallAsk {
  /** The ring's middle, where the boss stands. */
  middle: Vec;
  /** Where the rider stands. */
  rider: Vec;
  /** The tick of the still. */
  tick: number;
  /** In its strike's first tick; else in its tell. */
  live: boolean;
  /** The share of the tell that is run at the still (0 to 1). */
  share: number;
  /** The boss's stand-in stands on the ring's middle. */
  body: boolean;
  /** The role's bag keeps the marks; false: it keeps none (the sheet's proof of what the game draws of them today). */
  kept: boolean;
}

export interface CallLaid { ring: { x: number; y: number; r: number }; marks: Vec[]; boss: Enemy }

/** Lay the fight into a state: the ring, the boss's stand-in, the rider and the call's marks in the role's bag. */
export function layCall(state: State, card: CallCard, ask: CallAsk): CallLaid {
  const hz = settingNumber('sim_step_hz');
  const who = WHO[card.of];
  const ring = { x: ask.middle.x, y: ask.middle.y, r: settingNumber('boss_arena_radius_L') };
  state.rider.pos = { ...ask.rider };
  state.rider.prev = { ...ask.rider };
  const hp = settingNumber('hp_light');
  const boss = addEnemy(state, {
    body: who.standIn, role: who.role, hpClass: 'Boss', form: 'giant', owner: 'boss',
    pos: { ...ask.middle }, prev: { ...ask.middle }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_boss_body_radius_L'), hurtRadius: settingNumber('enemy_boss_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: !ask.body, status: {}, ai: {},
  });
  // The role's aim: both stand on the ring's middle here, so both lines are the one from it to the rider.
  const aim = Math.atan2(ask.rider.y - ring.y, ask.rider.x - ring.x);
  const marks: Vec[] = [];
  for (let k = 0; k < card.marks; k++) {
    const a = aim + ((k + 1 / 2) * Math.PI * 2) / card.marks;
    const mark = { x: ring.x + Math.cos(a) * ring.r, y: ring.y + Math.sin(a) * ring.r };
    if (card.of !== 'arms' || Math.hypot(mark.x - ask.rider.x, mark.y - ask.rider.y) >= card.clearL) marks.push(mark);
  }
  const tell = Math.max(1, Math.round(card.tellS * hz));
  const share = ask.live ? 1 : ask.share > 0 ? (ask.share < 1 ? ask.share : 1) : 0;
  const liveAt = ask.live ? ask.tick : ask.tick + (tell - Math.round(tell * share));
  const endAt = liveAt + Math.max(1, Math.round(card.strikeS * hz));
  if (card.of === 'rookery') {
    addHazard(state, {
      ownerId: boss.id, owner: 'boss', attack: card.name, class: card.cls, phase: ask.live ? 'live' : 'tell',
      shape: { kind: 'ring', x: ring.x, y: ring.y, rInner: 0, rOuter: card.ringL }, liveAt, endAt, tellAt: liveAt - tell, once: false, own: {},
    });
  }
  const fight: BossFight = {
    fight: 0, last: false, card: who.card, enemyId: boss.id, stage: 'fight', warningUntil: 0,
    ring: { ...ring, locked: true }, open: false, openUntil: 0,
    own: { [who.key]: { attack: 'call', phase: ask.live ? 'strike' : 'tell', from: liveAt - tell, until: ask.live ? endAt : liveAt, marks: (ask.kept ? marks : []) as unknown as Json } },
  };
  state.boss = fight;
  return { ring, marks, boss };
}

/** The entry marks of a state as its fight's role keeps them, the share of the call's tell run and whether it strikes; null where none. */
export function marksOf(state: State): { ring: { x: number; y: number; r: number }; marks: Vec[]; t: number; live: boolean } | null {
  const fight = state.boss;
  if (!fight || !fight.ring) return null;
  for (const key of [WARLORD_KEY, SKYLORD_KEY]) {
    const own = fight.own[key] as { marks?: unknown; phase?: unknown; from?: unknown; until?: unknown } | undefined;
    if (!own || !Array.isArray(own.marks)) continue;
    const live = own.phase === 'strike';
    const from = Number(own.from);
    const until = Number(own.until);
    const t = live || !(until > from) ? 1 : Math.min(1, Math.max(0, (state.clock.tick - from) / (until - from)));
    return { ring: fight.ring, marks: (own.marks as unknown as Vec[]).map((m) => ({ x: m.x, y: m.y })), t, live };
  }
  return null;
}
