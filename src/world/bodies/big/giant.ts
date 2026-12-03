// The Giant Boar Raider, the giant of 5:00 of LA1.1 (game-plan/boss-cards/LA1-borderland-keep.md l.185 to l.196;
// the approved picture is EN3's giant): its clips, timed by the rules' own kit of a giant's fight.
import { stepHz } from '../plan';
import type { BigClips } from './big';
import { even } from './big';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import type { PartName } from './plan';
import { bigTimes, codeMotionOfBig, giantMovePoseRate, giantShadowShare, kitOfLand, landOf, partKeys } from './plan';

/** The part of assets-src/ that holds its keys. Its id, pack and form are the part's own (keys.json). */
export const GIANT_BOAR_PART: PartName = 'body-la1-giant-boar-raider';

/** The names the boss module gives a giant's two attacks (src/sim/boss/index.ts, AttackName). */
const HOOK = 'hook';
const WARCRY = 'warcry';

/** A giant's body of a part: the clips of its keys on the times of the kit of its land. */
export function giantBody(part: PartName = GIANT_BOAR_PART): BigBody {
  const keys = partKeys(part), id = keys.look;
  const kit = kitOfLand(landOf(id)), times = bigTimes(landOf(id));
  const n = (clip: string) => need(keys.clips, clip, part);
  const clips: BigClips = {
    entry: even(n('entry'), n('entry') * times.entryKey),
    // a pose a second by the gait of the regular it grows from; not rounded to whole ticks
    move: even(n('move'), (n('move') * stepHz()) / giantMovePoseRate(id), true),
    rest: even(n('rest'), times.rest),
    flinch: even(n('flinch'), times.flinch),
    deathKeys: n('death'),
    attacks: [cardAttack(HOOK, 'hook', kit.giant.hook, n, times), cardAttack(WARCRY, 'cry', kit.giant.warcry, n, times)],
    times,
    motion: codeMotionOfBig(),
  };
  n('open');
  return { id, part, clips, radiusL: kit.giant.bodyR, shadowShare: giantShadowShare(id) };
}
