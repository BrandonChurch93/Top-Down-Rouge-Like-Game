// A giant of the Swarmer (game-plan/ENEMIES-bosses.md, the giants' table and card G1): the Giant Boar Raider, the
// giant of 5:00 of LA1.1 (game-plan/boss-cards/LA1-borderland-keep.md l.185 to l.196; the approved picture is
// EN3's giant), the Giant Briar Thrall of land 2 (game-plan/boss-cards/LA2-blackwood-weald.md l.184 to l.192) and
// the Giant Bog Drowned of land 3 (game-plan/boss-cards/LA3-blighted-mire.md l.187 to l.191), the Giant Sand
// Skitterer of land 4 (game-plan/boss-cards/LA4-scorched-wastes.md l.201 to l.217) and the Giant Frost Draugr of
// land 5 (game-plan/boss-cards/LA5-frostpeak-pass.md l.170 to l.182), the Giant Ash Thrall of land 6
// (game-plan/boss-cards/LA6-ashen-citadel.md l.169 to l.181), the Giant Redcap Cutthroat of land 7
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
export const GIANT_ASH_PART: PartName = 'body-la6-giant-ash-thrall';
export const GIANT_REDCAP_PART: PartName = 'body-la7-giant-redcap-cutthroat';
export const GIANT_ACOLYTE_PART: PartName = 'body-la8-giant-marble-acolyte';

/**
 * THE FALL OUT OF AN OPENING (./big.ts, BigClips.openFall): the bodies of this file that are DOWN in their opening
 * and stood up by death-1, and the key each one's fall begins on where it died in its opening (`death-<n>`).
 * RULED by the lead on Dec 8, 2026, 4:21 AM MT on each body's own sheet (assets-src/<part>/proof/, KNEE-FALL.json):
 * "THE RULE I TOOK: a key is named where the body is DOWN in its opening (kneeling, squatting, sitting, lying, on
 * its fists) and death-1 stands it up on its legs; not where it stands on its feet and death-1 throws its trunk
 * back, and not where naming leaves the fall with near-alike keys. NAMED, YES as you picked: ... Marble Acolyte
 * death-2; Redcap Cutthroat death-2 ..."
 * NOT NAMED by the same ruling: the Giant Boar Raider ("in his opening he stands on his feet, stooped; death-1 reads
 * as the blow throwing him upright and back").
 * The key stands through the ticks of the keys before it and its own; the fall takes the ticks it took. A death
 * with no bit `open` on the dead item is the death of before. To undo a body: its line here.
 */
const OPEN_FALL: ReadonlyMap<PartName, number> = new Map([
  [GIANT_REDCAP_PART, 2],
  [GIANT_ACOLYTE_PART, 2],
]);

/**
 * THE RECOVERY INTO THE OPENING (./big.ts, BigClips.openInto): the bodies of this file whose added attack's recovery
 * brings them up before the opening lays them low again, and how many keys of that recovery each lays BEFORE its
 * opening; the keys left out show as the opening closes. The counts are my pick from each body's own rows of the
 * sheets of Dec 10, 2026 (assets-src/body-la1-giant-boar-raider/proof/, INTO-WAYS-1-4.json, INTO-WAYS-5-6.json, INTO-WAYS-7-8.json).
 * RULED by the lead on Dec 10, 2026, 1:08 AM MT on those sheets: "RULED: ROAD C FOR EVERY GIANT, WITH YOUR OWN COUNTS:
 * keeping two: Boar Raider, Battering Rammer, Sandstone Golem, Snow Stalker, Glacial Ram, Hellhound, Blackthorn
 * Knight, Marble Acolyte, Dawn Lancer; keeping one: Frost Draugr, Ash Thrall, Iron Juggernaut, Gloam Hound; as built:
 * Gargoyle Hound, Sand Skitterer, Jackal Raider, Redcap Cutthroat, Brazen Eye Wheel. The giants of lands 2 and 3 are
 * not drawn now (held by pipeline/art/held.json): YES. A working look under the guard, not called finished."
 * NOT NAMED, looked at on the same sheets: the Giant Sand Skitterer and the Giant Redcap Cutthroat (as built they go
 * down and stay down). On no sheet: the two of lands 2 and 3 (pipeline/art/held.json passes them by).
 * To undo a body: its line here.
 */
const INTO_OPENING: ReadonlyMap<PartName, number> = new Map([
  [GIANT_BOAR_PART, 2],
  [GIANT_ACOLYTE_PART, 2],
  [GIANT_DRAUGR_PART, 1],
  [GIANT_ASH_PART, 1],
]);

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
    openFall: OPEN_FALL.get(part),
    openInto: INTO_OPENING.get(part),
    attacks: [cardAttack(HOOK, 'hook', kit.giant.hook, n, times), cardAttack(WARCRY, 'cry', kit.giant.warcry, n, times)],
    times,
    motion: codeMotionOfBig(),
  };
  // the Giant Boar Raider alone of this family: his card's last death key is "a short spray, fading" (game-plan/
  // boss-cards/LA1-borderland-keep.md l.193); the others' cards name elements that are not painted (./painter.ts, BigBody.spray)
  return { id, part, clips, radiusL: kit.giant.bodyR, shadowShare: giantShadowShare(id), spray: part === GIANT_BOAR_PART ? true : undefined };
}
