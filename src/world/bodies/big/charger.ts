// A giant of the Telegraphed Charger (game-plan/ENEMIES-bosses.md, the giants' table and card G3): the Giant
// Battering Rammer of LA1.1 (game-plan/boss-cards/LA1-borderland-keep.md l.211 to l.222; the approved picture is
// EN3's rammer, bottom right), the Giant Glacial Ram of land 5 (game-plan/boss-cards/LA5-frostpeak-pass.md l.198 to
// l.210), the Giant Iron Juggernaut of land 6 (game-plan/boss-cards/LA6-ashen-citadel.md l.197 to l.209) and the
// Giant Dawn Lancer of land 8 (game-plan/boss-cards/LA8-dawnreach-terrace.md l.236 to l.249). Their clips, timed by the rules' own kit of a giant's fight in the body's own land.
import { ticksOf } from '../../../sim/contract/ticks';
import { settingNumber } from '../../../data/index';
import type { Kit } from '../../../sim/boss/kit';
import type { Clip } from '../clip';
import { stepHz } from '../plan';
import type { BigAttack, BigClips } from './big';
import { deathSprayShare, even } from './big';
import { effects } from '../../effects/said';
import { GLASS } from '../ice';
import { FLAG } from '../../sheets/words';
import { cardAttack, need } from './cards';
import type { BigBody } from './painter';
import { ironStamp } from './iron-stamp';
import type { PartName } from './plan';
import { bigTimes, bossChargePoseRate, codeMotionOfBig, giantMovePoseRate, giantShadowShare, kitOfLand, landOf, partKeys } from './plan';

/** The part of assets-src/ that holds its keys. Its id, pack and form are the part's own (keys.json). */
export const GIANT_RAMMER_PART: PartName = 'body-la1-giant-battering-rammer';
export const GIANT_RAM_PART: PartName = 'body-la5-giant-glacial-ram';
export const GIANT_JUGGERNAUT_PART: PartName = 'body-la6-giant-iron-juggernaut';
export const GIANT_LANCER_PART: PartName = 'body-la8-giant-dawn-lancer';

/**
 * THE FALL OUT OF AN OPENING (./big.ts, BigClips.openFall): the bodies of this file that are DOWN in their opening
 * and stood up by death-1, and the key each one's fall begins on where it died in its opening (`death-<n>`).
 * RULED by the lead on Dec 9, 2026, 7:58 PM MT on the body's own sheet (assets-src/<part>/proof/, KNEE-FALL.json):
 * "The Giant Hellhound and the Giant Iron Juggernaut begin the fall out of an opening at death-2 (death-1 stands
 * each of them up ...)". No other body of this file is named: the Battering Rammer, the Glacial Ram and the Dawn
 * Lancer fall from their first key, as every death.
 * The key stands through the ticks of the keys before it and its own; the fall takes the ticks it took. A death
 * with no bit `open` on the dead item is the death of before. To undo a body: its line here.
 */
const OPEN_FALL: ReadonlyMap<PartName, number> = new Map([
  [GIANT_JUGGERNAUT_PART, 2],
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
 * Every body of this file is named. The Battering Rammer and the Dawn Lancer by my eye where the sheet's measure
 * picked otherwise (the sheets' own words under their rows).
 * To undo a body: its line here.
 */
const INTO_OPENING: ReadonlyMap<PartName, number> = new Map([
  [GIANT_RAMMER_PART, 2],
  [GIANT_RAM_PART, 2],
  [GIANT_LANCER_PART, 2],
  [GIANT_JUGGERNAUT_PART, 1],
]);

/** The names the boss module gives a giant Charger's two attacks and the state its Wall Breaker ends in (src/sim/boss/index.ts). */
const RAM = 'ram';
const WALL_BREAKER = 'wallbreaker';
const SLAM = 'slam';

/** One key held for a state's length. */
function held(ticks: number): Clip {
  return { name: 'idle', starts: [0], ticks: Math.max(1, ticks), loop: false };
}

// LA6's two head-down travel paintings show the tucked boot and the extended
// greave. Alternate them at charge cadence. Ram uppercuts on the last beat;
// Wall Breaker keeps running until the separate slam state owns the landing.
function ironStride(attack: BigAttack, other: BigAttack): BigAttack {
  const ticks = attack.strike.ticks;
  const beats = Math.max(2, Math.round(ticks * bossChargePoseRate() / stepHz()));
  const frames = Array.from({ length: beats }, (_, i) => {
    if (attack.prefix === 'ram' && i === beats - 1) return 'ram-strike-2';
    return `${i % 2 ? other.prefix : attack.prefix}-strike-1`;
  });
  return { ...attack, strike: even(beats, ticks), strikeFrames: [frames],
    strikeKeys: frames.map(frame => frame === 'ram-strike-2' ? 1 : 0) };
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
  let ram = cardAttack(RAM, 'ram', g.ram, n, times);
  if (part === GIANT_RAM_PART) {
    // The strike clip counts back from the actual stop. Equal halves put the
    // horns up at launch when ice cuts the run below half its normal length.
    // Keep the head down until the last sprint beat, even on a clipped lane.
    const toss = Math.max(1, Math.round(stepHz() / bossChargePoseRate()));
    ram = { ...ram, strike: { ...ram.strike, starts: [0, ram.strike.ticks - toss] } };
  }
  let breaker: BigAttack = {
    ...cardAttack(WALL_BREAKER, 'breaker', g.wallbreaker, n, times),
    strike: even(run, Math.max(1, ticksOf(g.wallbreaker.strikeS ?? 0))),
  };
  if (part === GIANT_RAMMER_PART) {
    // Off the back, level, then lift and plant three times. Keep the
    // original final hold (including the first loop's extra warning).
    const hold = breaker.tell.starts.at(-1)!;
    const starts = [0, .2, .4, .52, .64, .76, .88, 1].map(share => share * hold);
    breaker = { ...breaker, tell: { ...breaker.tell, starts }, tellKeys: [0, 1, 2, 3, 2, 3, 2, 3] };
  }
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
    attacks: part === GIANT_JUGGERNAUT_PART ? [ironStride(ram, breaker), ironStride(breaker, ram)] : [ram, breaker],
    own: {
      [SLAM]: { prefix: 'breaker-strike', clip: held(ticksOf(g.wallbreaker.ringS)), keys: [n('breaker-strike') - 1] },
    },
    times,
    motion: codeMotionOfBig(),
  };
  const body = { id, part, clips, radiusL: g.bodyR, shadowShare: giantShadowShare(id) };
  if (part === GIANT_JUGGERNAUT_PART) return ironStamp(body, breaker.tell);
  if (part === GIANT_RAM_PART) return { ...body, behind: glacialSnow(clips, g) };
  return { ...body, spray: part === GIANT_RAMMER_PART ? true : undefined };
}

function glacialSnow(clips: BigClips, giant: Kit['giant']): NonNullable<BigBody['behind']> {
  const front = settingNumber('enemy_giant_hurt_radius_L');
  const pad = settingNumber('mark_paint_outset_L');
  return frames => (item, sink, pose, scale) => {
    // The moving front starts ahead of the feet. Scuff only the snow
    // behind its swept rear, never the waiting ring or the slam itself.
    if (item.state === 'strike' && (pose.clip === 'ram-strike' || pose.clip === 'breaker-strike')) {
      const lane = pose.clip === 'ram-strike' ? giant.ram : giant.wallbreaker;
      const age = (sink.now ?? 0) - (item.stateSince ?? sink.now ?? 0);
      const travel = lane.longL * (age - 1) / Math.max(1, ticksOf(lane.strikeS ?? 0));
      const clear = Math.min(.84, travel - lane.deepL - pad);
      if (!(clear > .12)) return;
      const angle = item.moveAngle ?? item.angle, c = Math.cos(angle), s = Math.sin(angle);
      const dust = effects(sink).dust ?? 1;
      for (const side of [-1, 1]) {
        const back = lane.deepL - front + pad + clear * (side > 0 ? .55 : .72);
        const x = item.x - c*back - s*side*.38, y = item.y - s*back + c*side*.38;
        const tilt = angle - side*.19;
        sink.add('tri', x, y, clear*.78, .16, tilt, 0x395679, .82*dust);
        sink.add('tri', x - s*side*.07, y + c*side*.07, clear*.73, .1, tilt, 0xd9eef5, .94*dust);
        const t = item.flags & FLAG.reduceMotion ? .5 : (age / 7 + side*.25) % 1;
        sink.picture('fx-steel/dust-2', x - s*side*t*.24, y + c*side*t*.24,
          clear*.74, .36, angle, 0xd9eef5, (1-t)*dust, .5, .5);
        for (let i = 0; i < 3; i++) {
          const drift = side * (.05 + .16*t + .09*i);
          const trail = clear * (.18 + .34*t - .14*i);
          const chip = Math.min(clear*.24, .115 - .023*i);
          sink.add('diamond', x - c*trail - s*drift, y - s*trail + c*drift,
            chip*1.6, chip, tilt, 0xe4f6ff, (1 - t*t)*dust);
        }
      }
      return;
    }
    // Death key 3: the spine breaks above the fallen flank.
    if (pose.clip !== 'death') return;
    const t = deathSprayShare(clips, pose.t);
    if (t === undefined || t >= 1) return;
    const still = (item.flags & FLAG.reduceMotion) !== 0;
    const fly = still ? .55 : t;
    const fade = Math.min(1, 6*t, 1.6*(1-t));
    const amount = effects(sink).dust ?? 1;
    const dust = frames('fx-steel/dust-2');
    if (dust) for (const side of [-1, 1]) {
      const w = scale * (1 + .8*fly);
      sink.picture('fx-steel/dust-2', item.x + side*.48*w, item.y - .12*scale,
        side*w, w*dust.hL/dust.wL, 0, 0xb6a69c, .65*fade*amount, .5, .5);
    }
    const name = GLASS.part + '/' + GLASS.fallen[1];
    const chip = frames(name);
    if (!chip) return;
    const count = Math.max(3, Math.round(9*amount));
    for (let i = 0; i < count; i++) {
      const side = 2*i/(count-1) - 1;
      const x = item.x + item.facing * scale * (side * (.66 + fly) - .18);
      const lift = (.55 + .20*(i%3)) * (1 - .55*Math.abs(side));
      const y = item.y - scale * (.46*(1-fly) + lift*4*fly*(1-fly));
      const h = scale * (.18 + .055*((i*5)%4));
      sink.picture(name, x, y, h*chip.wL/chip.hL, h, side*(1+fly)*item.facing,
        0xffffff, fade, .5, .5);
    }
  };
}
