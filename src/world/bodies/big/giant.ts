// A giant of the Swarmer (game-plan/ENEMIES-bosses.md, the giants' table and card G1): the Giant Boar Raider, the
// giant of 5:00 of LA1.1 (game-plan/boss-cards/LA1-borderland-keep.md l.185 to l.196; the approved picture is
// EN3's giant), the Giant Briar Thrall of land 2 (game-plan/boss-cards/LA2-blackwood-weald.md l.184 to l.192) and
// the Giant Bog Drowned of land 3 (game-plan/boss-cards/LA3-blighted-mire.md l.187 to l.191), the Giant Sand
// Skitterer of land 4 (game-plan/boss-cards/LA4-scorched-wastes.md l.201 to l.217) and the Giant Frost Draugr of
// land 5 (game-plan/boss-cards/LA5-frostpeak-pass.md l.170 to l.182), the Giant Redcap Cutthroat of land 7
// (game-plan/boss-cards/LA7-gloaming-glade.md l.204 to l.215) and the Giant Marble Acolyte of land 8
// (game-plan/boss-cards/LA8-dawnreach-terrace.md l.209 to l.221).
// Their clips, timed by the rules' own kit of a giant's fight in the body's own land.
import { stepHz } from '../plan';
import type { BigClips } from './big';
import { even } from './big';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import type { PartName } from './plan';
import { bigTimes, codeMotionOfBig, giantMovePoseRate, giantShadowShare, kitOfLand, landOf, partKeys } from './plan';

/** The part of assets-src/ that holds its keys. Its id, pack and form are the part's own (keys.json). */
export const GIANT_BOAR_PART: PartName = 'body-la1-giant-boar-raider';
export const GIANT_THRALL_PART: PartName = 'body-la2-giant-briar-thrall';
export const GIANT_DROWNED_PART: PartName = 'body-la3-giant-bog-drowned';
export const GIANT_SKITTERER_PART: PartName = 'body-la4-giant-sand-skitterer';
export const GIANT_DRAUGR_PART: PartName = 'body-la5-giant-frost-draugr';
export const GIANT_REDCAP_PART: PartName = 'body-la7-giant-redcap-cutthroat';
export const GIANT_ACOLYTE_PART: PartName = 'body-la8-giant-marble-acolyte';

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
    openKeys: n('open'),
    deathKeys: n('death'),
    attacks: [cardAttack(HOOK, 'hook', kit.giant.hook, n, times), cardAttack(WARCRY, 'cry', kit.giant.warcry, n, times)],
    times,
    motion: codeMotionOfBig(),
  };
  return { id, part, clips, radiusL: kit.giant.bodyR, shadowShare: giantShadowShare(id) };
}
