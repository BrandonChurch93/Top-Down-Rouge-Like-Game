import type { PictureBend, WorldItem, WorldSink } from '../../contracts/world';
import { kitCardDurationS, kitNumber } from '../../data/index';
import { ticksOf } from '../../sim/contract/ticks';
import { FLAG } from '../sheets/words';
import { mothSwoop } from './moth-swoop-la7';

const gap = kitNumber('Bo1', 'Tell', 'gap_s');
const throws = Array.from({ length: kitNumber('Bo1', 'Tell', 'count') }, (_, i) => ticksOf(i * gap));
const setCap = ticksOf(kitCardDurationS('Bo4', 'Wind-up'));
const ease = (v: number): number => {
  const t = Math.max(0, Math.min(1, v));
  return t * t * (3 - 2 * t);
};

export function releaseBendLA7(item: WorldItem, sink: WorldSink, key: string,
  _x: number, y: number, w: number, h: number, rot: number): PictureBend | undefined {
  if (key === 'field-la7/enemy_la7_deaths_head_moth' && (item.card === 'S1' || item.state === 'perch'))
    return mothSwoop(item, sink, w, h, rot);
  if (item.form !== 'boss' || item.deadAt !== undefined || item.pale !== undefined ||
      item.flags & (FLAG.open | FLAG.stunned | FLAG.leaving | FLAG.reduceMotion) ||
      item.pose === 'out' || item.pose === 'under' || item.stateSince === undefined ||
      item.until === undefined || sink.now === undefined) return;
  const t = sink.now - item.stateSince, span = item.until - item.stateSince;
  if (t < 0 || t >= span) return;
  const p = t / span, load = ease(p / .7), release = 1 - ease(p);
  const tell = item.state === 'tell', strike = item.state === 'strike';
  const sheet = key.startsWith('field-la7-dread/') ? 'field-la7-dread/enemy_la7_' : 'field-la7/enemy_la7_';
  const base = sheet + (item.state === 'windup' || item.card?.startsWith('Bo') ? 'spore_duchess'
    : item.state === 'spilled' || item.card?.startsWith('R') ? 'hob_horse_thief' : 'deaths_head_moth');
  const face = Math.sign(w);
  const bend = (from: number, to: number, x: number, down: number): PictureBend => {
    const u = face * x * h, v = down * h;
    return { from: -from * h, to: -to * h, dx: u * Math.cos(rot) - v * Math.sin(rot),
      dy: u * Math.sin(rot) + v * Math.cos(rot) };
  };
  // These two phases have no card: the first cap is still in her hand,
  // and the burrs have landed without a separate strike interval.
  if (key === base && item.state === 'windup') return bend(.48, .79, -.135 * load, .086 * Math.sin(Math.PI * load) - .068 * load);
  if (key === base && item.state === 'spilled') return bend(.46, .8, -.136 * release, .052 * release);
  if (item.card === 'S3' && item.state === 'recovery' && (key === base || key === base + '_strike')) {
    const lift = ease((p - .43) / .57);
    return bend(.16 - .54 * lift, .78, -.102 * lift, .12 * Math.sin(Math.PI * p) - .24 * lift);
  }
  // The primary Duchess also holds the cap above her glove while the phase sheet streams.
  const primaryLob = item.card === 'Bo1' && key === base;
  if ((!tell && !strike) || (!primaryLob && key !== base + (tell ? '_tell' : '_strike'))) return;
  switch (item.card) {
    case 'Bo1': {
      // A failed way-out check cancels the remaining caps while the first
      // ring is still closing. Hold the drawn wrist until a ring locks.
      if (strike) return bend(.46, .75, .071 * release, .045 * release);
      const launched = item.lobThrown ?? throws.length;
      if (!launched) return;
      let i = 0;
      while (i + 1 < launched && t >= throws[i + 1]!) i++;
      const beat = Math.min(1, (t - throws[i]!) / ((throws[i + 1] ?? span) - throws[i]!));
      const reach = .128 - .235 * ease(beat / .75);
      return bend(.55, .96, reach, .076 * Math.sin(Math.PI * beat) - .035);
    }
    case 'Bo2':
      return tell ? bend(.29, .74, -.065 * load + .18 * ease((p - .36) / .34), .154 * load)
        : bend(.34, .75, .144 * (1 - ease(p / .36)), .118 * release);
    case 'Bo3':
      return tell ? bend(.18, .74, -.044 * load, .188 * load)
        : bend(.23, .73, .022 * release, .17 - .113 * ease(p / .55));
    case 'Bo4': {
      const set = ease(t / setCap);
      return tell ? bend(.32, .82, .102 * Math.sin(Math.PI * set) - .087 * set,
        -.096 * Math.sin(Math.PI * set * 2) + .045 * set)
        : bend(.35, .76, -.125 * release, -.054 * release);
    }
    case 'S1':
    case 'S4': {
      // The sim removes the body during each climb. In the live lane,
      // tuck the forewings, then lower the hooks into the existing perch.
      if (!strike || item.pose !== 'air') return;
      const land = ease((p - .62) / .38);
      const cross = item.card === 'S4';
      const sweep = h * (cross ? .106 : .052) * Math.sin(Math.PI * p);
      return { from: -(.9 + .68 * land) * h, to: -.11 * h,
        dx: (cross ? Math.cos(item.angle) : face) * sweep,
        dy: (item.y - y) * land - .115 * h * (1 - land) + (cross ? Math.sin(item.angle) * sweep : 0) };
    }
    case 'S2':
      return tell ? bend(.41, .04, .055 * load, -.12 * load)
        : bend(.51, .09, .083 * release, .128 * release);
    case 'S3':
      return tell ? bend(.27, .9, .116 * load, .068 * Math.sin(Math.PI * load) - .133 * load)
        : bend(.22, .84, -.17 * release, .148 * release);
    case 'R1':
      return tell ? bend(.44, .77, -.143 * load, .1 * Math.sin(Math.PI * load) - .04 * load) : undefined;
    case 'R2': {
      // Pull around the saddle and snap toward the locked pin fan. The
      // bolts themselves are already in the flight pass.
      const pull = h * (tell ? -.118 * load : .152 * release);
      return { from: -.47 * h, to: -.73 * h, dx: pull * Math.cos(item.angle),
        dy: pull * Math.sin(item.angle) - .052 * h * (tell ? load : release) };
    }
    case 'R3': {
      const turn = ease((p - .18) / .49);
      const drive = h * (tell ? -.135 * ease(p / .22) + .206 * turn : .146 - .068 * ease(p));
      const down = h * (tell ? .103 * turn : .068 - .116 * Math.sin(Math.PI * p));
      return { from: -.16 * h, to: -.57 * h, dx: drive * Math.cos(item.angle),
        dy: drive * Math.sin(item.angle) + down };
    }
    case 'R4':
      return tell ? bend(.24, .57, .09 * Math.sin(Math.PI * load) - .144 * load, -.065 * load)
        : bend(.25, .59, -.157 + .265 * ease(p), .094 * Math.sin(Math.PI * p));
  }
}
