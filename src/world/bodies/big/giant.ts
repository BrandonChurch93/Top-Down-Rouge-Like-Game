// The Giant Boar Raider, the giant of 5:00 of LA1.1 (game-plan/boss-cards/LA1-borderland-keep.md l.185 to l.196;
// the approved picture is EN3's giant): its clips, timed by the rules' own kit of a giant's fight.
import { ticksOf } from '../../../sim/contract/ticks';
import { stepHz } from '../plan';
import type { BigAttack, BigClips } from './big';
import { bigTell, even } from './big';
import type { BigBody } from './painter';
import type { PartName } from './plan';
import { bigTimes, codeMotionOfBig, giantMovePoseRate, giantShadowShare, kitOfLand, landOf, partKeys } from './plan';

/** The part of assets-src/ that holds its keys. Its id, pack and form are the part's own (keys.json). */
export const GIANT_BOAR_PART: PartName = 'body-la1-giant-boar-raider';

/** The names the boss module gives a giant's two attacks (src/sim/boss/index.ts, AttackName). */
const HOOK = 'hook';
const WARCRY = 'warcry';

function need(clips: Readonly<Record<string, number>>, clip: string, part: string): number {
  const n = clips[clip];
  if (n === undefined || n < 1) throw new Error(`The part ${part} holds no key of the clip ${clip}`);
  return n;
}

/** A giant's body of a part: the clips of its keys on the times of the kit of its land. */
export function giantBody(part: PartName = GIANT_BOAR_PART): BigBody {
  const keys = partKeys(part), id = keys.look;
  const kit = kitOfLand(landOf(id)), times = bigTimes(landOf(id));
  const n = (clip: string) => need(keys.clips, clip, part);
  const attack = (code: string, prefix: string, card: { name: string; tellS: number; strikeS: number | null; recoveryS: number }): BigAttack => ({
    names: [code, card.name],
    prefix,
    tell: bigTell(card.tellS, ticksOf(card.tellS), n(`${prefix}-tell`), times),
    // a strike is at least one tick long, as the rules have it (src/sim/boss/index.ts, startTell)
    strike: even(n(`${prefix}-strike`), Math.max(1, ticksOf(card.strikeS ?? 0))),
    recovery: even(n(`${prefix}-recovery`), ticksOf(card.recoveryS)),
  });
  const clips: BigClips = {
    entry: even(n('entry'), n('entry') * times.entryKey),
    // a pose a second by the gait of the regular it grows from; not rounded to whole ticks
    move: even(n('move'), (n('move') * stepHz()) / giantMovePoseRate(id), true),
    rest: even(n('rest'), times.rest),
    flinch: even(n('flinch'), times.flinch),
    deathKeys: n('death'),
    attacks: [attack(HOOK, 'hook', kit.giant.hook), attack(WARCRY, 'cry', kit.giant.warcry)],
    times,
    motion: codeMotionOfBig(),
  };
  n('open');
  return { id, part, clips, radiusL: kit.giant.bodyR, shadowShare: giantShadowShare(id) };
}
