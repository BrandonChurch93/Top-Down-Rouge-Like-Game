// A giant of the Pack Flanker (game-plan/ENEMIES-bosses.md, the giants' table and card G2): the Giant Gargoyle
// Hound of LA1.1 (game-plan/boss-cards/LA1-borderland-keep.md l.198 to l.209; the approved picture is EN3's
// hound, bottom left), the Giant Dire Wolf of land 2 (game-plan/boss-cards/LA2-blackwood-weald.md l.194 to
// l.201), the Giant Marsh Leech of land 3 (game-plan/boss-cards/LA3-blighted-mire.md l.196 to l.201), the Giant
// Jackal Raider of land 4 (game-plan/boss-cards/LA4-scorched-wastes.md l.222 to l.238), the Giant Snow Stalker of
// land 5 (game-plan/boss-cards/LA5-frostpeak-pass.md l.184 to l.196), the Giant Hellhound of land 6
// (game-plan/boss-cards/LA6-ashen-citadel.md l.183 to l.195), the Giant Gloam Hound of land 7
// (game-plan/boss-cards/LA7-gloaming-glade.md l.217 to l.229) and the Giant Brazen Eye-Wheel of land 8
// (game-plan/boss-cards/LA8-dawnreach-terrace.md l.223 to l.234). Their clips, timed by the rules' own kit of a giant's fight in the body's own land.
import { ticksOf } from '../../../sim/contract/ticks';
import type { Clip } from '../clip';
import { stepHz } from '../plan';
import type { BigAttack, BigClips, BigOwnClip, BigPace } from './big';
import { attackOf, bigPoseAt, even } from './big';
import { leechCrouch } from './leech-la3';
import type { CardTimes } from './cards';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import type { BigTimes, PartName } from './plan';
import { bigTimes, codeMotionOfBig, gaitLs, giantGait, giantMovePoseRate, giantShadowShare, kitOfLand, landOf, partKeys, walkPoseRate } from './plan';

/** The part of assets-src/ that holds its keys. Its id, pack and form are the part's own (keys.json). */
export const GIANT_HOUND_PART: PartName = 'body-la1-giant-gargoyle-hound';
export const GIANT_WOLF_PART: PartName = 'body-la2-giant-dire-wolf';
export const GIANT_LEECH_PART: PartName = 'body-la3-giant-marsh-leech';
export const GIANT_JACKAL_PART: PartName = 'body-la4-giant-jackal-raider';
export const GIANT_STALKER_PART: PartName = 'body-la5-giant-snow-stalker';
export const GIANT_HELLHOUND_PART: PartName = 'body-la6-giant-hellhound';
export const GIANT_GLOAM_PART: PartName = 'body-la7-giant-gloam-hound';
export const GIANT_WHEEL_PART: PartName = 'body-la8-giant-brazen-eye-wheel';

/**
 * THE FALL OUT OF AN OPENING (./big.ts, BigClips.openFall): the bodies of this file that are DOWN in their opening
 * and stood up by death-1, and the key each one's fall begins on where it died in its opening (`death-<n>`).
 * RULED by the lead on Dec 8, 2026, 4:21 AM MT on each body's own sheet (assets-src/<part>/proof/, KNEE-FALL.json):
 * "THE RULE I TOOK: a key is named where the body is DOWN in its opening (kneeling, squatting, sitting, lying, on
 * its fists) and death-1 stands it up on its legs; not where it stands on its feet and death-1 throws its trunk
 * back, and not where naming leaves the fall with near-alike keys. NAMED, YES as you picked: ... Gloam Hound
 * death-2; Jackal Raider death-3 ..."
 * NOT NAMED by the same ruling: the Snow Stalker ("death-1 reads as a last heave ...; named, its fall is three
 * near-alike lying keys").
 * RULED by the lead on Dec 9, 2026, 7:58 PM MT on the sheets of land 6's working looks: "The Giant Hellhound and
 * the Giant Iron Juggernaut begin the fall out of an opening at death-2 (death-1 stands each of them up ...)".
 * The key stands through the ticks of the keys before it and its own; the fall takes the ticks it took. A death
 * with no bit `open` on the dead item is the death of before. To undo a body: its line here.
 */
const OPEN_FALL: ReadonlyMap<PartName, number> = new Map([
  [GIANT_JACKAL_PART, 3],
  [GIANT_GLOAM_PART, 2],
  [GIANT_HELLHOUND_PART, 2],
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
 * NOT NAMED, looked at on the same sheets: the Giant Gargoyle Hound, the Giant Jackal Raider and the Giant Brazen Eye
 * Wheel (as built they go down and stay down). On no sheet: the two of lands 2 and 3 (pipeline/art/held.json).
 * To undo a body: its line here.
 */
const INTO_OPENING: ReadonlyMap<PartName, number> = new Map([
  [GIANT_STALKER_PART, 2],
  [GIANT_HELLHOUND_PART, 2],
  [GIANT_GLOAM_PART, 1],
]);

/**
 * THE EASE OUT OF THE OPENING'S KEY (./big.ts, BigClips.openEase): the bodies of this file whose fall out of an
 * opening does not switch from the opening's key in one tick. RULED by the lead on Dec 9, 2026, 10:00 PM MT on the
 * Giant Hellhound's sheet (assets-src/body-la6-giant-hellhound/proof/, FALL-SHEET.json): "row A turns from warm to
 * grey in one step ... C keeps him solid and takes the warmth down evenly ... YOUR PICK STANDS, C, at the switch
 * out of the openings key ALONE". His opening is painted lit by his own fire and his fall is painted grey. No other
 * body of this file is named: none was looked at for a step of colour. To undo a body: its line here.
 */
const OPEN_EASE: ReadonlySet<PartName> = new Set([GIANT_HELLHOUND_PART]);

/** The names the boss module gives a giant Pack Flanker's two attacks and the state between two lunges (src/sim/boss/index.ts). */
const CUT_IN = 'cutin';
const POUNCE = 'pounce';
const CROUCH = 'crouch';

/** One key held for a state's length. */
function held(ticks: number): Clip {
  return { name: 'idle', starts: [0], ticks: Math.max(1, ticks), loop: false };
}

/**
 * The walk at the rules' Walk. The card gives the body a faster gait (\"runs at the rider in a crouched lope\",
 * the card l.201) and the rules walk every giant at Walk between its attacks (src/sim/boss/kit.ts, walkLs), so
 * the part holds both: `move`, the lope, and `pace`, the walk.
 * PICK (the lead's ruling of Dec 4, 2026, 6:12 AM MT: \"the card's gait where a card names one ...; in a rest a
 * giant stands or walks at Walk and never faster than its card's gait\"; no line of the plan says at which speed
 * the lope begins): the walk's keys show while the rules move the body no faster than midway between Walk and
 * its card's gait, the lope's above it. To undo: leave `pace` out and the lope shows at every speed.
 * The walk's keys are a near step, the passing pose and a far step: a stride shows the passing pose twice.
 */
function paceOf(keys: number, walkLs: number, gaitSpeedLs: number): BigPace {
  const shown = keys < 3 ? Array.from({ length: keys }, (_, k) => k) : [...Array.from({ length: keys }, (_, k) => k), ...Array.from({ length: keys - 2 }, (_, k) => keys - 2 - k)];
  return { prefix: 'pace', clip: even(shown.length, (shown.length * stepHz()) / walkPoseRate(), true), keys: shown, maxLs: (walkLs + Math.max(walkLs, gaitSpeedLs)) / 2 };
}

/** The clips a part may hold for the travel of a lunge of its Pounce Chain and for the crouch between two. */
const POUNCE_TRAVEL = 'pounce-travel';
const POUNCE_CROUCH = 'pounce-crouch';

/**
 * The Pounce Chain's strike. The rules play it once a lane (card G2).
 * A part without a travel key of its own (the Giant Gargoyle Hound; its card, LA1-borderland-keep.md l.208:
 * "Strike 2 per lunge: travel; impact") shows its strike's keys in order in every lunge.
 * A part with one (the Giant Dire Wolf; its card, LA2-blackwood-weald.md l.200: "Three impacts: first jaw shoots
 * under the ruff, second jaw flares with shoulders canted, third teeth close under low forehead. One travel key
 * each: legs stretch, muzzle fixed") paints an impact a lane: a lunge shows its lane's impact as it leaves the
 * ground, then the travel key or keys, each for the same share of the lunge.
 * A part with a travel key and ONE impact for every lane (the Giant Jackal Raider; its card,
 * LA4-scorched-wastes.md l.237: "Strike (2 poses per lunge, used three times ...): travel pose, airborne horizontal
 * lunge down the 2.25 L lane ...; impact pose, twin cross-slash at the leading edge") shows them in the card's own
 * order in every lunge: the travel key or keys, then the impact.
 */
function pounceOf(base: BigAttack, impacts: number, travel: number, strikeTicks: number): BigAttack {
  if (travel < 1) return base;
  const after = Array.from({ length: travel }, (_, k) => `${POUNCE_TRAVEL}-${k + 1}`);
  return {
    ...base,
    strike: even(1 + travel, strikeTicks),
    strikeFrames: impacts === 1 ? [[...after, `${base.prefix}-strike-1`]] : Array.from({ length: impacts }, (_, lane) => [`${base.prefix}-strike-${lane + 1}`, ...after]),
  };
}

/**
 * THE DOOR OF A LENT CLIP (the lead's ruling of Dec 6, 2026, 5:50 PM MT: "a part may name the keys of another clip
 * for a clip it lacks (the Hound: pounce-strike reads the three cutin-strike keys) ... no new picture").
 * A part that paints no strike of its Pounce Chain (the Giant Gloam Hound; its card, LA7-gloaming-glade.md l.228:
 * "Strike 3 per bound, the Cut-in set: drive; travel; landing crouch"; and the Giant Brazen Eye-Wheel; its card,
 * LA8-dawnreach-terrace.md l.233: "Strike 3 per roll, the Cut-in set: drive; travel; skid entry"; the lead's word
 * of Dec 6, 2026, 6:51 PM MT: "no pounce-strike sheet, the door of the Hound serves: yes") shows the keys of its Cut-in's strike in
 * every bound, in their order, each for the same share of the bound: one run of frames for every lane. The
 * strike's clip is counted by the lent clip's keys, and no frame of the clip the part lacks is ever asked.
 */
const LENT_STRIKE = `${CUT_IN}-strike`;
function lentPounce(card: CardTimes, n: (clip: string) => number, times: BigTimes): BigAttack {
  const own = `${POUNCE}-strike`;
  const base = cardAttack(POUNCE, POUNCE, card, (clip) => n(clip === own ? LENT_STRIKE : clip), times);
  return { ...base, strikeFrames: [Array.from({ length: n(LENT_STRIKE) }, (_, k) => `${LENT_STRIKE}-${k + 1}`)] };
}

/**
 * The crouch between two lunges. The Hound's card, l.208: "Between lunges, the 0.15 s land crouch is the third
 * pose of each Cut-in strike, held." The Wolf's card, l.200: "on each landing it plants one paw, compresses and
 * sets muzzle along next already locked lane", a key of its own (`pounce-crouch-1`).
 */
function crouchOf(clips: Readonly<Record<string, number>>, cutinStrike: number, ticks: number): BigOwnClip {
  return clips[POUNCE_CROUCH] !== undefined ? { prefix: POUNCE_CROUCH, clip: held(ticks), keys: [0] } : { prefix: 'cutin-strike', clip: held(ticks), keys: [cutinStrike - 1] };
}

/** A giant Pack Flanker's body of a part: the clips of its keys on the times of the kit of its land. */
export function flankerGiantBody(part: PartName = GIANT_HOUND_PART): BigBody {
  const keys = partKeys(part), id = keys.look;
  const kit = kitOfLand(landOf(id)), times = bigTimes(landOf(id)), g = kit.giant;
  const n = (clip: string) => need(keys.clips, clip, part);
  const clips: BigClips = {
    entry: even(n('entry'), n('entry') * times.entryKey),
    // the lope: a pose a second by the gait of the regular it grows from; not rounded to whole ticks
    move: even(n('move'), (n('move') * stepHz()) / giantMovePoseRate(id), true),
    pace: keys.clips['pace'] !== undefined ? paceOf(n('pace'), kit.walkLs, gaitLs(giantGait(id))) : undefined,
    rest: even(n('rest'), times.rest),
    flinch: even(n('flinch'), times.flinch),
    openKeys: n('open'),
    deathKeys: n('death'),
    openFall: OPEN_FALL.get(part),
    openInto: INTO_OPENING.get(part),
    openEase: OPEN_EASE.has(part) ? true : undefined,
    attacks: [
      cardAttack(CUT_IN, 'cutin', g.cutin, n, times),
      keys.clips[`${POUNCE}-strike`] === undefined
        ? lentPounce(g.pounce, n, times)
        : pounceOf(cardAttack(POUNCE, 'pounce', g.pounce, n, times), n('pounce-strike'), keys.clips[POUNCE_TRAVEL] ?? 0, Math.max(1, ticksOf(g.pounce.strikeS ?? 0))),
    ],
    own: { [CROUCH]: crouchOf(keys.clips, n('cutin-strike'), ticksOf(g.pounce.crouchS)) },
    times,
    motion: codeMotionOfBig(),
  };
  // the Giant Gargoyle Hound alone of this family: his card's last death key is "dust and moss, fading" (game-plan/
  // boss-cards/LA1-borderland-keep.md l.206), and the effects painter's spray of a body of stone is grit and dust, never
  // blood (src/world/effects/index.ts, STONE); the others' cards name elements that are not painted
  const body: BigBody = { id, part, clips, radiusL: g.bodyR, shadowShare: giantShadowShare(id), spray: part === GIANT_HOUND_PART ? true : undefined };
  const leech = part === GIANT_LEECH_PART;
  if (!leech && part !== GIANT_WHEEL_PART) return body;
  return {
    ...body,
    poseAt(at, now) {
      // A rim-shortened G2 can otherwise skip the Leech's lane-specific
      // jaw strike entirely. Fit the keys to the run, not the recoil clock.
      if (leech && at.state === 'crouch') return leechCrouch(bigPoseAt(clips, at, now), at, now);
      if ((!leech || at.card === 'G2') && at.state === 'strike' && at.deadAt === undefined &&
          at.stateSince !== undefined && at.until !== undefined) {
        const span = at.until - at.stateSince, full = attackOf(clips, at.card)?.strike.ticks;
        if (full !== undefined && span > 0 && span < full) {
          return bigPoseAt(clips, { ...at, until: now + (at.until - now) * full / span }, now);
        }
      }
      return bigPoseAt(clips, at, now);
    },
  };
}
