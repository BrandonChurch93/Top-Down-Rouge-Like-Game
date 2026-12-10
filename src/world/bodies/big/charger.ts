// A giant of the Telegraphed Charger (game-plan/ENEMIES-bosses.md, the giants' table and card G3): the Giant
// Battering Rammer of LA1.1 (game-plan/boss-cards/LA1-borderland-keep.md l.211 to l.222; the approved picture is
// EN3's rammer, bottom right), the Giant Glacial Ram of land 5 (game-plan/boss-cards/LA5-frostpeak-pass.md l.198 to
// l.210), the Giant Iron Juggernaut of land 6 (game-plan/boss-cards/LA6-ashen-citadel.md l.197 to l.209) and the
// Giant Dawn Lancer of land 8 (game-plan/boss-cards/LA8-dawnreach-terrace.md l.236 to l.249). Their clips, timed by the rules' own kit of a giant's fight in the body's own land.
import { ticksOf } from '../../../sim/contract/ticks';
import type { Clip } from '../clip';
import { stepHz } from '../plan';
import type { BigAttack, BigClips } from './big';
import { even } from './big';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import type { PartName } from './plan';
import { bigTimes, codeMotionOfBig, giantMovePoseRate, giantShadowShare, kitOfLand, landOf, partKeys } from './plan';

/** The part of assets-src/ that holds its keys. Its id, pack and form are the part's own (keys.json). */
export const GIANT_RAMMER_PART: PartName = 'body-la1-giant-battering-rammer';
export const GIANT_RAM_PART: PartName = 'body-la5-giant-glacial-ram';
export const GIANT_JUGGERNAUT_PART: PartName = 'body-la6-giant-iron-juggernaut';
export const GIANT_LANCER_PART: PartName = 'body-la8-giant-dawn-lancer';

/** The names the boss module gives a giant Charger's two attacks and the state its Wall Breaker ends in (src/sim/boss/index.ts). */
const RAM = 'ram';
const WALL_BREAKER = 'wallbreaker';
const SLAM = 'slam';

/** One key held for a state's length. */
function held(ticks: number): Clip {
  return { name: 'idle', starts: [0], ticks: Math.max(1, ticks), loop: false };
}

/** A giant Charger's body of a part: the clips of its keys on the times of the kit of its land. */
export function chargerGiantBody(part: PartName = GIANT_RAMMER_PART): BigBody {
  const keys = partKeys(part), id = keys.look;
  const kit = kitOfLand(landOf(id)), times = bigTimes(landOf(id)), g = kit.giant;
  const n = (clip: string) => need(keys.clips, clip, part);
  // The Wall Breaker (the card of the body, l.221: \"Strike 2: travel pose, the run; impact pose, the ram driven
  // into the ground at the lane's end as the end ring's damage starts\"). The rules run the lane as the strike
  // and hold the end ring's time as a state of its own, `slam` (src/sim/boss/index.ts, nextPhase): the keys
  // before the last are the run's, the last is the slam's.
  const run = Math.max(1, n('breaker-strike') - 1);
  const breaker: BigAttack = {
    ...cardAttack(WALL_BREAKER, 'breaker', g.wallbreaker, n, times),
    strike: even(run, Math.max(1, ticksOf(g.wallbreaker.strikeS ?? 0))),
  };
  const clips: BigClips = {
    entry: even(n('entry'), n('entry') * times.entryKey),
    // a pose a second by the gait of the regular it grows from; not rounded to whole ticks
    move: even(n('move'), (n('move') * stepHz()) / giantMovePoseRate(id), true),
    rest: even(n('rest'), times.rest),
    flinch: even(n('flinch'), times.flinch),
    openKeys: n('open'),
    deathKeys: n('death'),
    attacks: [cardAttack(RAM, 'ram', g.ram, n, times), breaker],
    own: {
      [SLAM]: { prefix: 'breaker-strike', clip: held(ticksOf(g.wallbreaker.ringS)), keys: [n('breaker-strike') - 1] },
    },
    times,
    motion: codeMotionOfBig(),
  };
  return { id, part, clips, radiusL: g.bodyR, shadowShare: giantShadowShare(id) };
}
