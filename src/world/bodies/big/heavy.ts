// A giant of the Heavy Shieldbearer (game-plan/ENEMIES-bosses.md, the giants' table and card G4): the Giant
// Barkskin Treant of land 2 (game-plan/boss-cards/LA2-blackwood-weald.md l.203 to l.210; its kind is EN12's
// treant) and the Giant Mire Troll of land 3 (game-plan/boss-cards/LA3-blighted-mire.md l.206 to l.210; its kind is
// EN14's troll) and the Giant Sandstone Golem of land 4 (game-plan/boss-cards/LA4-scorched-wastes.md l.243 to l.258;
// its kind is EN16's golem) and the Giant Blackthorn Knight of land 7 (game-plan/boss-cards/LA7-gloaming-glade.md
// l.231 to l.242). Their clips, timed by the rules' own kit of a giant's fight in the body's own land.
import { stepHz } from '../plan';
import type { BigClips } from './big';
import { even } from './big';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import type { PartName } from './plan';
import { bigTimes, codeMotionOfBig, giantMovePoseRate, giantShadowShare, kitOfLand, landOf, partKeys } from './plan';

/** The part of assets-src/ that holds its keys. Its id, pack and form are the part's own (keys.json). */
export const GIANT_TREANT_PART: PartName = 'body-la2-giant-barkskin-treant';
export const GIANT_TROLL_PART: PartName = 'body-la3-giant-mire-troll';
export const GIANT_GOLEM_PART: PartName = 'body-la4-giant-sandstone-golem';
export const GIANT_KNIGHT_PART: PartName = 'body-la7-giant-blackthorn-knight';

/**
 * THE FALL OUT OF AN OPENING (./big.ts, BigClips.openFall): the bodies of this file that are DOWN in their opening
 * and stood up by death-1, and the key each one's fall begins on where it died in its opening (`death-<n>`).
 * RULED by the lead on Dec 8, 2026, 4:21 AM MT on each body's own sheet (assets-src/<part>/proof/, KNEE-FALL.json):
 * "THE RULE I TOOK: a key is named where the body is DOWN in its opening (kneeling, squatting, sitting, lying, on
 * its fists) and death-1 stands it up on its legs; not where it stands on its feet and death-1 throws its trunk
 * back, and not where naming leaves the fall with near-alike keys. NAMED, YES as you picked: Blackthorn Knight
 * death-2; ... Sandstone Golem death-3 ..."
 * The key stands through the ticks of the keys before it and its own; the fall takes the ticks it took. A death
 * with no bit `open` on the dead item is the death of before. To undo a body: its line here.
 */
const OPEN_FALL: ReadonlyMap<PartName, number> = new Map([
  [GIANT_GOLEM_PART, 3],
  [GIANT_KNIGHT_PART, 2],
]);

/**
 * THE RECOVERY INTO THE OPENING (./big.ts, BigClips.openInto): the bodies of this file whose added attack's recovery
 * brings them up before the opening lays them low again, and how many keys of that recovery each lays BEFORE its
 * opening; the keys left out show as the opening closes. The counts are my pick from each body's own rows of the
 * sheets of Dec 10, 2026 (assets-src/body-la1-giant-boar-raider/proof/, INTO-WAYS-1-4.json, INTO-WAYS-7-8.json).
 * RULED by the lead on Dec 10, 2026, 1:08 AM MT on those sheets: "RULED: ROAD C FOR EVERY GIANT, WITH YOUR OWN COUNTS:
 * keeping two: Boar Raider, Battering Rammer, Sandstone Golem, Snow Stalker, Glacial Ram, Hellhound, Blackthorn
 * Knight, Marble Acolyte, Dawn Lancer; keeping one: Frost Draugr, Ash Thrall, Iron Juggernaut, Gloam Hound; as built:
 * Gargoyle Hound, Sand Skitterer, Jackal Raider, Redcap Cutthroat, Brazen Eye Wheel. The giants of lands 2 and 3 are
 * not drawn now (held by pipeline/art/held.json): YES. A working look under the guard, not called finished."
 * On no sheet: the two of lands 2 and 3 (pipeline/art/held.json passes them by).
 * To undo a body: its line here.
 */
const INTO_OPENING: ReadonlyMap<PartName, number> = new Map([
  [GIANT_GOLEM_PART, 2],
  [GIANT_KNIGHT_PART, 2],
]);

/** The names the boss module gives a giant Heavy's two attacks (src/sim/boss/index.ts, AttackName). */
const SHOVE = 'shove';
const BULWARK = 'bulwark';

/**
 * A giant Heavy's body of a part: the clips of its keys on the times of the kit of its land. The inherited Giant
 * Shield Shove's keys are `shove-*`; the Bulwark Slam's are `slam-*` (the card, l.209: "Impact: slab edge gouges
 * the ground; travel: shelf caps bob as warned band grows", the strike's two keys over the band's own time).
 */
export function heavyGiantBody(part: PartName = GIANT_TREANT_PART): BigBody {
  const keys = partKeys(part), id = keys.look;
  const kit = kitOfLand(landOf(id)), times = bigTimes(landOf(id)), g = kit.giant;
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
    attacks: [cardAttack(SHOVE, 'shove', g.shove, n, times), cardAttack(BULWARK, 'slam', g.bulwark, n, times)],
    times,
    motion: codeMotionOfBig(),
  };
  return { id, part, clips, radiusL: g.bodyR, shadowShare: giantShadowShare(id) };
}
