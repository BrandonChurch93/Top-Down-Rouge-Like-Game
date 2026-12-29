// The Siege-Breaker Ogre, the boss of 10:00 of LA1.1 (game-plan/boss-cards/LA1-borderland-keep.md l.18 to l.44;
// the approved picture is EN4-1): its clips, timed by the rules' own kit of a Breaker's fight.
import { settingNumber } from '../../../data/index';
import { ticksOf } from '../../../sim/contract/ticks';
import type { Clip } from '../clip';
import { stepHz } from '../plan';
import type { BigAttack, BigClips } from './big';
import { even } from './big';
import { cardAttack, need } from './cards';
import type { Behind, BigBody } from './painter';
import type { FrameBook } from '../regular';
import { FLAG } from '../../sheets/words';
import type { PartName } from './plan';
import { bigTimes, bossChargePoseRate, bossMovePoseRate, bossShadowShare, codeMotionOfBig, kitOfLand, landOf, partKeys } from './plan';

/** The part of assets-src/ that holds its keys. Its id, pack and form are the part's own (keys.json). */
export const OGRE_PART: PartName = 'body-la1-siege-breaker-ogre';

/** The names the boss module gives a Breaker's three attacks and its two states of its own (src/sim/boss/index.ts). */
const CHARGE = 'charge';
const SMASH = 'smash';
const QUAKE = 'quake';
const WALL_STUN = 'wallStun';
const WRONG_FOOT = 'wrongFoot';

/** The Charge's strike: the clip, and the key each of its starts shows where the run's steps repeat. */
interface ChargeStrike {
  readonly clip: Clip;
  readonly keys?: readonly number[];
}

/**
 * The Charge's strike: its length follows the lane, so the clip is the longest run (the card's length at its
 * pace) and ends where the run ends; a shorter run begins further into it.
 * PICK (the card, l.31: "2: travel pose, a charging run ...; impact pose, the leading club end at the lane's
 * front 1 L as the damage starts"; no line times the two): the impact pose, the part's last strike key, shows
 * while the run covers its last leading edge (`boss_leading_edge_L` at the Charge's pace), the travel before it.
 * PICK (the same line names one travel pose; held for the whole lane the Ogre slides, the fault the lead named on
 * Dec 3, 2026, 4:34 AM MT): where the part holds more than two strike keys, the keys before the last are the steps
 * of the run (the clip table's row Move: near step, rise, far step, drop) and loop at `poseRate` poses a second
 * until the impact. To undo: a part with two strike keys shows the one travel pose again.
 */
function chargeStrike(keys: number, lengthL: number, paceLs: number, edgeL: number, poseRate: number): ChargeStrike {
  const run = Math.max(1, ticksOf(lengthL / paceLs));
  if (keys < 2) return { clip: even(keys, run) };
  const impact = Math.max(0, run - ticksOf(edgeL / paceLs));
  if (keys === 2) return { clip: { name: 'strike', starts: [0, impact], ticks: run, loop: false } };
  const step = stepHz() / poseRate, steps = keys - 1;
  const starts: number[] = [], shown: number[] = [];
  for (let k = 0; k * step < impact; k++) {
    starts.push(k * step);
    shown.push(k % steps);
  }
  starts.push(impact);
  shown.push(keys - 1);
  return { clip: { name: 'strike', starts, ticks: run, loop: false }, keys: shown };
}

// The first two keys belong to the approach. Only the lurch, kneel and rise
// use the opening clock; each end takes one flinch, leaving the knee held.
function wrongFoot(keys: number, openTicks: number, quick: number): Clip {
  if (keys < 3 || quick * (keys - 1) >= openTicks) return even(keys, openTicks);
  const starts = Array.from({ length: keys }, (_, k) => (k < keys - 1 ? quick * k : openTicks - quick));
  return { name: 'hit', starts, ticks: openTicks, loop: false };
}

/**
 * The Wall Stun's keys over the stun (the card, game-plan/boss-cards/LA1-borderland-keep.md l.42: "Wall Stun key
 * poses: 1, impact recoil, club bouncing off the stakes and splinters flying; 2, reeling back, helm askew; 3, dazed
 * sway, eyes unfocused, three small birds of dust circling the helm; 4, shakes its head and lifts the club (the
 * stun ends)").
 * WHY (O1899, the mapper's row of Dec 6, 2026: the Wall Stun cannot be told from his standing): the four keys
 * split the stun evenly, and the first (the club flung up) and the last (the club back on the shoulder) each
 * stood a quarter of it: half of the stun he was drawn with the club up, near his standing.
 * RULED (the lead, Dec 6, 2026, 11:45 PM MT): "key 1 (the impact recoil) and key 4 (shakes its head and lifts the
 * club) each as short as a key of his flinch, keys 2 and 3 share the rest of the stun; the shares are a pick of
 * the build, logged as such, no number of the plan."
 * PICK (the line orders the keys and times none): the first and the last key each stand `quick`, one key of his
 * flinch (the flinch's length over its keys); the keys between share what is left evenly. A stun too short for
 * that, or a part with fewer than three keys, splits evenly. To undo: `even(keys, stunTicks)`.
 */
function wallStun(keys: number, stunTicks: number, quick: number): Clip {
  if (keys < 3 || quick * 2 >= stunTicks) return even(keys, stunTicks);
  const each = (stunTicks - 2 * quick) / (keys - 2);
  const starts = Array.from({ length: keys }, (_, k) => (k === 0 ? 0 : k === keys - 1 ? stunTicks - quick : quick + each * (k - 1)));
  return { ...even(keys, stunTicks), starts };
}

// EN4-1's wall keys contain the body only. Anchor the burst to the lane's
// actual end, not to the club already recoiling over the Ogre's shoulder.
function wallImpact(frames: FrameBook, stun: Clip): Behind {
  return (item, sink, pose, scale, alpha) => {
    if (item.state !== WALL_STUN || item.until === undefined || sink.now === undefined) return;
    const age = stun.ticks - (item.until - sink.now);
    const calm = (item.flags & FLAG.reduceMotion) !== 0;
    if (age < 0 || age >= stun.ticks) return;
    const burst = age / (stun.starts[2]! / 2);
    if (burst < 1) {
      const x = item.pillarImpact?.x ?? item.x + item.size * Math.cos(item.angle);
      const y = item.pillarImpact?.y ?? item.y + item.size * Math.sin(item.angle);
      const t = calm ? .35 : burst;
      for (let i = 0; i < 6; i++) {
        const key = 'fx-keg/splinter-' + (i + 1), chip = frames(key);
        if (!chip) continue;
        const a = i * Math.PI / 3, reach = (.16 + t * (.52 + .18 * (i % 2))) * scale;
        sink.picture(key, x + Math.cos(a) * reach, y + Math.sin(a) * reach - (.45 + t * (1 - t)) * scale,
          chip.wL * scale, chip.hL * scale, a + t * 3, 0xffffff, alpha * (1 - burst), chip.ax, chip.ay);
      }
    }
    // Pick up the stun as the splinters clear. The second key reels back:
    // its helm is at x=40 of 124, with the foot anchor at x=101. The
    // third key bows forward instead. Keep one orbit clock across both.
    const reels = pose.frame === 'wallstun-2';
    if (reels ? burst < 1 : pose.frame !== 'wallstun-3') return;
    const helm = reels ? -.62 : .43;
    const turn = calm ? 0 : (age - stun.starts[2]!) / (stun.starts[3]! - stun.starts[2]!);
    for (let i = 0; i < 3; i++) {
      const a = (turn + i / 3) * Math.PI * 2;
      const x = item.x + (helm * item.facing + .51 * Math.cos(a)) * scale;
      const y = item.y + (-1.73 + .14 * Math.sin(a)) * scale;
      const flap = .52 + .31 * Math.sin(a * 4);
      for (const side of [-1, 1]) {
        sink.picture('fx-steel/dust-1', x, y, side * .18 * scale, .095 * scale,
          -side * flap, 0xffffff, alpha, 0, .5);
      }
    }
  };
}

/** A Breaker's body of a part: the clips of its keys on the times of the kit of its land. */
export function ogreBody(part: PartName = OGRE_PART): BigBody {
  const keys = partKeys(part), id = keys.look;
  const kit = kitOfLand(landOf(id)), times = bigTimes(landOf(id)), b = kit.breaker;
  const n = (clip: string) => need(keys.clips, clip, part);
  const run = chargeStrike(n('charge-strike'), b.charge.lengthL, b.charge.paceLs, kit.leadingEdgeL, bossChargePoseRate());
  const charge: BigAttack = {
    ...cardAttack(CHARGE, 'charge', b.charge, n, times),
    strike: run.clip,
    strikeKeys: run.keys,
  };
  const stun = wallStun(n('wallstun'), ticksOf(b.wallStunS), times.flinch / n('flinch'));
  const clips: BigClips = {
    entry: even(n('entry'), n('entry') * times.entryKey),
    move: even(n('move'), (n('move') * stepHz()) / bossMovePoseRate(), true),
    rest: even(n('rest'), times.rest),
    flinch: even(n('flinch'), times.flinch),
    deathKeys: n('death'),
    attacks: [charge, cardAttack(SMASH, 'smash', b.smash, n, times), cardAttack(QUAKE, 'quake', b.quake, n, times)],
    own: {
      // the card, l.42, orders the Wall Stun's four keys and times none: wallStun, above
      [WALL_STUN]: { prefix: 'wallstun', clip: stun },
      shuffleFirst: { prefix: 'wrongfoot', clip: even(1, times.flinch), keys: [0] },
      shuffleSecond: { prefix: 'wrongfoot', clip: even(1, times.flinch), keys: [1] },
      [WRONG_FOOT]: { prefix: 'wrongfoot', keys: [2, 3, 4],
        clip: wrongFoot(n('wrongfoot') - 2, ticksOf(settingNumber('ogre.wrongfoot_open_s')), ticksOf(settingNumber('boss_flinch_s'))) },
    },
    times,
    motion: codeMotionOfBig(),
  };
  n('open');
  // his death's last key (game-plan/boss-cards/LA1-borderland-keep.md l.27): "it crumbles into a short dark-red spray and dust"
  return { id, part, clips, radiusL: b.bodyR, shadowShare: bossShadowShare(), spray: true,
    behind: frames => wallImpact(frames, stun) };
}
