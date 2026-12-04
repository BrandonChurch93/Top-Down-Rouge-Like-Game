// A giant of the Pack Flanker (game-plan/ENEMIES-bosses.md, the giants' table and card G2): the Giant Gargoyle
// Hound of LA1.1 (game-plan/boss-cards/LA1-borderland-keep.md l.198 to l.209; the approved picture is EN3's
// hound, bottom left). Its clips, timed by the rules' own kit of a giant's fight.
import { ticksOf } from '../../../sim/contract/ticks';
import type { Clip } from '../clip';
import { stepHz } from '../plan';
import type { BigClips, BigPace } from './big';
import { even } from './big';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import type { PartName } from './plan';
import { bigTimes, codeMotionOfBig, gaitLs, giantGait, giantMovePoseRate, giantShadowShare, kitOfLand, landOf, partKeys, walkPoseRate } from './plan';

/** The part of assets-src/ that holds its keys. Its id, pack and form are the part's own (keys.json). */
export const GIANT_HOUND_PART: PartName = 'body-la1-giant-gargoyle-hound';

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
    deathKeys: n('death'),
    // The Pounce Chain's strike is one lunge: the rules play it once a lane (card G2; the card of the body, l.208:
    // \"Strike 2 per lunge: travel; impact\").
    attacks: [cardAttack(CUT_IN, 'cutin', g.cutin, n, times), cardAttack(POUNCE, 'pounce', g.pounce, n, times)],
    own: {
      // The card, l.208: \"Between lunges, the 0.15 s land crouch is the third pose of each Cut-in strike, held.\"
      [CROUCH]: { prefix: 'cutin-strike', clip: held(ticksOf(g.pounce.crouchS)), keys: [n('cutin-strike') - 1] },
    },
    times,
    motion: codeMotionOfBig(),
  };
  n('open');
  return { id, part, clips, radiusL: g.bodyR, shadowShare: giantShadowShare(id) };
}
