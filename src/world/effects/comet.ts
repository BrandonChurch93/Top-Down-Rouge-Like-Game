/**
 * THE COMET FLAIL (game-plan/BALANCE-weapons.md l.1134 to l.1139, the fusion of the Spiked Flail and the
 * Fireball: "Keeps from the Flail: one ball on a 2.1 L chain, one circle a second, Rot. From the Fireball: a
 * blast at the densest group, push, Burn."; "The ball is a burning comet, radius 0.5 L ... Each full circle
 * hurls one fireball at the densest group within 6.0 L: blast 1.3 L"; l.126: the Flail's ball turns clockwise;
 * game-plan/SOUND.md l.353, W079: "A burning ball 0.5 L wide circles the knight once a second on a 2.1 L
 * chain; each full circle it hurls one fireball"; game-plan/GAME-PLAN-catalogue.md l.204, the picture
 * WE-FU4-3). THE LEAD'S ORDER of Dec 9, 2026, 3:57 AM MT: the looks of the weapons that have no line, "the
 * five fusions, the Comet Flail first".
 *
 * THE ITEMS the scene hands (src/contracts/world.ts, kind shape; src/sim/weapons/comet_flail.ts): THE BALL,
 * one circle where the ball is, live, for as long as the weapon is carried (x, y its middle, size the radius
 * that hits, x2, y2 the knight's shown place: the chain's root); and for each fireball hurled ONE circle at
 * the landing place, r the blast's, a tell while the ball is in the air and live while it hurts.
 * WHICH IS WHICH: the item names no shape of the rules. A circle smaller than the blast's radius as written
 * is the ball; any other is a blast. The largest ball the rules can lay (the comet's radius by the cap of
 * Area) is under the smallest blast (Area is never under 1: src/sim/weapons/stats.ts); held by the test.
 *
 * WHAT IS LAID FOR THE BALL, cut by script from the fusion's own icon (assets-src/fx-comet/cut.py; no take):
 *  - THE TAIL: the icon's flame, unrolled and cut into straight pieces, laid along the ball's TRUE circle
 *    about the knight, behind it (the ball turns clockwise as the player sees it, l.126; the tail lies
 *    anticlockwise of it), each piece turned along the circle, the farthest first. The icon bends its tail
 *    about the handle; here it bends about the knight at the reach the rules give, whatever Area makes of
 *    the ball and of the chain. Each piece narrows and widens across, by the tick: the flame is not a still.
 *  - SPARKS: a few small discs of the flame's own two colours, shed behind the ball and flung outward.
 *  - THE CHAIN: the Flail's own links (fx-flail), end to end from the knight's hand to the ball's circle, as
 *    thick as the Flail lays them at the same Area.
 *  - THE WREATH: the flame about the ball, outside the circle that hits.
 *  - THE BALL: all the icon's paint inside the circle that hits (the molten ball, its spikes, the stub of its
 *    last link), as large as that circle, turned with its chain: laid last.
 * THE FIREBALL OF EACH FULL CIRCLE is the Fireball's own, by the Fireball's own painters (weapons.ts,
 * fireballOf): one fireball in the game, not two.
 *
 * BRIGHTNESS (l.1209): the flame (the wreath, the tail, the sparks) answers to the player's slider; the ball
 * and its chain are a body and iron, as the Flail's (starters.ts, flailBall), and stay whole. INSIDE A DANGER
 * MARK (l.1208, "and all six fusions"): the look says the word (weapons.ts, DIM_IN_MARK) and the scene holds
 * down all it lays. NEVER THE DANGER COLOUR (l.1212): the pictures are the icon's own orange and yellow,
 * untinted; the sparks' two colours are MEASURED on the icon's flame by the cut. No ground effect (l.1211
 * names none of it). No added light. This file reads no clock and keeps no memory.
 */
import type { WorldItem, WorldPainter, WorldSink } from '../../contracts/world';
import { settingNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { flailHand } from '../rider';
import { FIREBALL, FIREBALL_PART, FIREBALL_PART_SETTING, fireballBlast } from './open';
import { flailLinks, FLAIL_PART } from './starters';
import type { FrameBook, SettingsOf } from './steel';

export const COMET_LOOK = 'comet_flail';
export const COMET_PART = 'fx-comet';
/**
 * The two settings the part's radius is made of (assets-src/fx-comet/cut.py writes `size.setting` and
 * `size.times` from them): the comet's radius and the cap of Area. And the blast's radius as written, under
 * which a circle of the look is the ball.
 */
export const COMET_PART_SETTING = 'f_comet_comet_radius_L';
export const COMET_AREA_CAP_SETTING = 'area_mult_cap';
export const COMET_BLAST_SETTING = 'f_comet_blast_radius_L';
export const COMET_BALL = `${COMET_PART}/ball`;
export const COMET_WREATH = `${COMET_PART}/wreath`;
/** The tail's piece `i`, 0 the nearest the ball. */
export const cometTail = (i: number): string => `${COMET_PART}/tail-${i}`;

/** The two colours the cut MEASURED on the icon's flame (assets-src/fx-comet/pieces/index.json, `colours`; held to it by the test). */
export const COMET_CUT = { pale: 0xfd9602, ember: 0xfa4501 } as const;

/** PICKS of the look, each a share or a count, none a number of the game. */
export const COMET = {
  /** The cut's own (cut.py SEGMENTS, ROOT_AT, and the step it MEASURED on the unrolled tail; held to pieces/index.json by the test): the tail's pieces, where the first begins behind the ball's middle and how far each lies behind the one before it along the circle, in radii of the ball. Not read from a frame's width: the packer trims a frame's clear edge. */
  segments: 8,
  rootAt: 0.9,
  step: 0.6777,
  /** A piece of the tail narrows across by up to this share and widens again, once in `breathTicks` ticks, each piece `breathApart` of a turn after the one before it. */
  breath: 0.16,
  breathTicks: 12,
  breathApart: 0.29,
  /** The sparks: how many; each lives `sparkTicks` ticks, from the ball back over `sparkBack` of the tail's length, flung outward by up to `sparkOut` radii, at most `sparkSize` of the ball's radius, at most `sparkAlpha` strong. */
  sparks: 7,
  sparkTicks: 26,
  sparkBack: 0.85,
  sparkOut: 1.1,
  sparkSize: 0.13,
  sparkAlpha: 0.9,
} as const;

const WHITE = 0xffffff;
const TURN = Math.PI * 2;
const clamp01 = (v: number): number => (v < 0 ? 0 : v > 1 ? 1 : v);

export interface CometFacts {
  /** The radius the part is cut for, in L: the largest ball the rules can lay (index.ts, cometPartRadiusL). */
  readonly partRadiusL: number;
  /** The comet's radius as written (`f_comet_comet_radius_L`): the ball at Area 1, at which the chain is as thick as painted. */
  readonly ballRadiusL: number;
  /** The blast's radius as written (`f_comet_blast_radius_L`): a circle under it is the ball. */
  readonly blastRadiusL: number;
}

/** A number in [0, 1) that is a spark's own: by its place in the row, its life's count and a salt. No clock, no memory. */
function own(n: number, life: number, salt: number): number {
  const v = Math.sin(n * 12.9898 + life * 78.233 + salt * 37.719) * 43758.5453;
  return v - Math.floor(v);
}

/** Whether a circle of the look is the ball (and not a fireball's blast). */
export function isCometBall(item: WorldItem, facts: CometFacts): boolean {
  return item.shape === 'circle' && item.size < facts.blastRadiusL;
}

// Without the Flail sheet the rider cannot draw the inner pass either.
// Bridge the whole distance with the resident metal links, including when
// the Comet's own socket returns before its chain.
function residentLinks(item: WorldItem, sink: WorldSink, book: FrameBook, angle: number, socket: boolean): void {
  const link = 'fx-chime/chime';
  if (!book(link)) return;
  const carry = item.flailRider && book('rider/knight-spiked_flail');
  const hand = item.flailRider && carry && flailHand(item.flailRider, sink, carry);
  const x = hand?.x ?? item.x2, y = hand?.y ?? item.y2, r = item.size;
  const dx = item.x - x - (socket ? r * Math.cos(angle) : 0);
  const dy = item.y - y - (socket ? r * Math.sin(angle) : 0);
  const length = Math.hypot(dx, dy) - (socket ? 0 : .8 * r);
  if (!(length > 0)) return;
  const turn = Math.atan2(dy, dx), count = Math.ceil(length / (.75 * r)), step = length / count;
  for (let i = 0; i < count; i++) {
    const at = (i + .5) * step;
    sink.picture(link, x + at * Math.cos(turn), y + at * Math.sin(turn), step, (i % 2 ? .24 : .34) * r,
      turn, 0xd9edff, 1, .5, .5, false);
  }
}

/**
 * The painter of the look: the ball's circle to the comet, every other circle to `blast` (the Fireball's own
 * painters, as the look `fireball` is laid: weapons.ts).
 */
export function cometFlail(book: FrameBook, settings: SettingsOf, facts: CometFacts, blast: WorldPainter): WorldPainter {
  const hitTicks = ticksOf(settingNumber('w_fireball_hit_s'));
  const impact = fireballBlast(book, settings, settingNumber(FIREBALL_PART_SETTING));
  return (item: WorldItem, sink: WorldSink): void => {
    if (item.shape !== 'circle' || !(item.size > 0)) return;
    if (!isCometBall(item, facts)) {
      // burst() takes every foe inside this particular circle on landing,
      // not as the flame expands. Start at full reach, then keep the usual fade.
      if (item.state === 'live' && item.endAt === undefined && item.until !== undefined && sink.now !== undefined
        && sink.now < item.until + 1 - hitTicks + hitTicks * FIREBALL.fullBy) {
        impact({ ...item, t: FIREBALL.fullBy }, sink);
      } else blast(item, sink);
      return;
    }
    // iron is where the rules say and nowhere after
    if (item.endAt !== undefined || !(facts.partRadiusL > 0) || !(facts.ballRadiusL > 0)) return;
    const ball = book(COMET_BALL), wreath = book(COMET_WREATH), chain = book(`${FLAIL_PART}/chain`);
    const tails = Array.from({ length: COMET.segments }, (_, i) => book(cometTail(i)));
    const dx = item.x - item.x2, dy = item.y - item.y2;
    const reach = Math.hypot(dx, dy);
    const angle = reach > 0 ? Math.atan2(dy, dx) : item.angle;
    if (!ball || !wreath || tails.some((f) => !f)) {
      // The Fireball cut anchors on the head and its height is exactly
      // the head diameter. Trail along the orbit, not back over the links.
      const key = `${FIREBALL_PART}/ball`;
      const fire = book(key);
      if (!fire || !(fire.hL > 0)) return;
      if (chain && reach > 0) flailLinks(item, sink, book, chain, reach, angle, item.size / facts.ballRadiusL, 1);
      else if (reach > 0) residentLinks(item, sink, book, angle, false);
      const diameter = 2 * item.size;
      sink.picture(key, item.x, item.y, diameter * fire.wL / fire.hL, diameter,
        angle + TURN / 4, WHITE, 1, fire.ax, fire.ay, false);
      return;
    }
    const brightness = clamp01(settings(sink).brightness);
    const now = sink.now ?? item.until ?? 0;
    const k = item.size / facts.partRadiusL;

    if (reach > 0 && brightness > 0) {
      // THE TAIL, the farthest first: each piece on the ball's own circle, its step's middle that far behind the ball along it
      const step = COMET.step * item.size;
      for (let i = COMET.segments - 1; i >= 0; i--) {
        const f = tails[i]!;
        const a = angle - (COMET.rootAt * item.size + (i + 0.5) * step) / reach;
        const breath = 1 - COMET.breath * (0.5 + 0.5 * Math.sin(TURN * (now / COMET.breathTicks + i * COMET.breathApart)));
        sink.picture(cometTail(i), item.x2 + Math.cos(a) * reach, item.y2 + Math.sin(a) * reach, f.wL * k, f.hL * k * breath, a + TURN / 4, WHITE, brightness, f.ax, f.ay, false);
      }
      // THE SPARKS: each born at the ball, falling behind along the circle and flung outward, smaller and fainter as it goes
      const length = COMET.rootAt * item.size + COMET.segments * step;
      for (let n = 0; n < COMET.sparks; n++) {
        const clock = now / COMET.sparkTicks + n / COMET.sparks;
        const life = Math.floor(clock), u = clock - life;
        const size = item.size * COMET.sparkSize * (0.5 + 0.5 * own(n, life, 1)) * (1 - u);
        const alpha = COMET.sparkAlpha * brightness * (1 - u);
        if (!(size > 0) || !(alpha > 0)) continue;
        const a = angle - (length * COMET.sparkBack * (0.15 + 0.85 * u)) / reach;
        const d = reach + item.size * COMET.sparkOut * own(n, life, 2) * u;
        sink.add('disc', item.x2 + Math.cos(a) * d, item.y2 + Math.sin(a) * d, size, size, 0, own(n, life, 3) < 0.5 ? COMET_CUT.pale : COMET_CUT.ember, alpha);
      }
    }
    if (chain && reach > 0) {
      flailLinks(item, sink, book, chain, reach, angle, item.size / facts.ballRadiusL, 1);
    } else if (reach > 0) residentLinks(item, sink, book, angle, true);
    if (brightness > 0) sink.picture(COMET_WREATH, item.x, item.y, wreath.wL * k, wreath.hL * k, angle, WHITE, brightness, wreath.ax, wreath.ay, false);
    sink.picture(COMET_BALL, item.x, item.y, ball.wL * k, ball.hL * k, angle, WHITE, 1, ball.ax, ball.ay, false);
  };
}
