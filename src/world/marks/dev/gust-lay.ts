// The Rallying Roar and its gust, for the marks' dev page of a pack (dev/pack-state.ts, `lay: 'gust'`): the
// sheet of the Roar's gust (the lead's ruling of Dec 5, 2026, 3:56 AM MT, point 3: "build each of yours red
// first on a dev lay that hands the word by hand, a sheet each ... the Roar's gust (level 6)").
//
// RALLYING ROAR (game-plan/ENEMIES-bosses.md, card W2, l.497 to l.504), by the names of the data its role
// reads (src/sim/boss/warlord.ts, `roar`) and laid as the role keeps it in its own bag under its key: the
// attack `roar`, its phase and clock, the banner's place (held up in the Roar it "stands planted where the
// Warlord stands": plantAt) and `gust`, how far the gust's front is from the banner. It is no hazard.
//
// THE WARLORD'S BODY IS A STAND-IN: land 1's pack holds no picture of the Skull-Banner Warchief, so a body
// of the pack stands in its place with a boss's radii (the sheet says so on every still that shows it). It
// does not attack and the page hurts nobody. No banner is drawn: no picture of one is in the pack.
//
// A dev tool: no file of the game reads it. It types no number of the game.
import { kitCardDurationS, kitCardNumber, settingNumber } from '../../../data/index';
import { addEnemy } from '../../../sim/contract/index';
import type { BossFight, Enemy, Json, State, Vec } from '../../../sim/contract/index';
import { WARLORD_KEY } from '../../../sim/boss/warlord';
import { gustSettleStepOf } from '../gust';

const WHO = { card: 'Skull-Banner Warchief', role: 'Warlord', standIn: 'enemy_la1_giant_boar_raider' } as const;

export interface RoarAsk {
  /** The ring's middle. */
  middle: Vec;
  /** Where the Warlord stands and holds its banner. */
  stand: Vec;
  /** Where the rider stands. */
  rider: Vec;
  /** The tick of the still. */
  tick: number;
  /** In its strike; else in its tell. */
  live: boolean;
  /** The tell: the share of it that is run. The strike: the share of the gust's way its front has gone. */
  share: number;
  /** The Warlord's stand-in stands on the banner's foot. */
  body: boolean;
  /**
   * THE SETTLE BY HAND (PICK 58; the lead's yes of Dec 5, 2026, 11:29 AM MT; the scene's piece is NOT built):
   * so many ticks after the strike's last the Roar is still laid in its strike, its front carried on past the
   * card's reach by the named share of its own last step a tick (the lead's ruling of 12:11 PM MT: a third;
   * src/world/marks/gust.ts, gustSettleStepOf). Left out or nought: the Roar as the role keeps it. The marks'
   * painter lays nothing once the front is past gustSettleReachL() (src/world/marks/gust.ts).
   */
  past?: number;
  /** Of `past` alone, a sheet's question: another share of its own last step the front is carried on by a tick. Left out: the named share. */
  carry?: number;
}

export interface RoarLaid { ring: { x: number; y: number; r: number }; banner: Vec; front: number; reach: number; boss: Enemy }

/** Lay the fight into a state: the ring, the Warlord's stand-in, the rider and the Roar in the role's bag. */
export function layRoar(state: State, ask: RoarAsk): RoarLaid {
  const hz = settingNumber('sim_step_hz');
  const ring = { x: ask.middle.x, y: ask.middle.y, r: settingNumber('boss_arena_radius_L') };
  state.rider.pos = { ...ask.rider };
  state.rider.prev = { ...ask.rider };
  const hp = settingNumber('hp_light');
  const boss = addEnemy(state, {
    body: WHO.standIn, role: WHO.role, hpClass: 'Boss', form: 'giant', owner: 'boss',
    pos: { ...ask.stand }, prev: { ...ask.stand }, vel: { x: 0, y: 0 },
    radius: settingNumber('enemy_boss_body_radius_L'), hurtRadius: settingNumber('enemy_boss_hurt_radius_L'),
    hp, maxHp: hp, spawnTick: 0, onScreenTick: 0, targetable: true, contact: false, contactClass: 'Hit',
    slowMult: 1, stunUntil: 0, carriesGold: false, gone: !ask.body, status: {}, ai: {},
  });
  const share = ask.share > 0 ? (ask.share < 1 ? ask.share : 1) : 0;
  const from = kitCardNumber('W2', 'Tell', 'from_L');
  const reach = kitCardNumber('W2', 'Tell', 'to_L');
  const run = Math.max(1, Math.round((ask.live ? kitCardDurationS('W2', 'Strike') : kitCardNumber('W2', 'Tell', 'time_s')) * hz));
  // Past the strike's last tick (the settle by hand): the whole strike is run and the front goes on a step a tick.
  const past = ask.live && ask.past !== undefined && ask.past > 0 ? Math.round(ask.past) : 0;
  const front = !ask.live ? 0 : past > 0 ? reach + ((reach - from) / run) * (ask.carry !== undefined && ask.carry > 0 ? ask.carry : gustSettleStepOf()) * past : from + (reach - from) * share;
  const began = past > 0 ? ask.tick - run - past : ask.tick - Math.round(run * share);
  const fight: BossFight = {
    fight: 0, last: false, card: WHO.card, enemyId: boss.id, stage: 'fight', warningUntil: 0,
    ring: { ...ring, locked: true }, open: false, openUntil: 0,
    own: { [WARLORD_KEY]: { attack: 'roar', phase: ask.live ? 'strike' : 'tell', from: began, until: began + run, banner: { ...ask.stand } as unknown as Json, gust: front, marks: [] } },
  };
  state.boss = fight;
  return { ring, banner: { ...ask.stand }, front, reach, boss };
}

/** The Roar of a state as its fight's role keeps it: the ring, the banner, the body on its foot, the phase, the share of the tell run and the gust's front; null where none. */
export function roarOf(state: State): { ring: { x: number; y: number; r: number }; banner: Vec; body: number; live: boolean; t: number; front: number } | null {
  const fight = state.boss;
  if (!fight || !fight.ring) return null;
  const own = fight.own[WARLORD_KEY] as { attack?: unknown; phase?: unknown; from?: unknown; until?: unknown; banner?: unknown; gust?: unknown } | undefined;
  if (!own || own.attack !== 'roar' || (own.phase !== 'tell' && own.phase !== 'strike')) return null;
  const banner = own.banner as Vec | undefined;
  if (!banner || !Number.isFinite(banner.x) || !Number.isFinite(banner.y)) return null;
  const live = own.phase === 'strike';
  const from = Number(own.from);
  const until = Number(own.until);
  const t = !(until > from) ? 1 : Math.min(1, Math.max(0, (state.clock.tick - from) / (until - from)));
  // The body on the banner's foot: the Warlord, where it stands on it and is there to be seen.
  const boss = state.enemies.find((e) => e.id === fight.enemyId && !e.gone);
  const on = boss && Math.hypot(boss.pos.x - banner.x, boss.pos.y - banner.y) < boss.radius ? boss.radius : 0;
  return { ring: fight.ring, banner: { x: banner.x, y: banner.y }, body: on, live, t, front: Number(own.gust) };
}
