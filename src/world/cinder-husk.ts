import type { WorldItem, WorldSink } from '../contracts/world';
import { settingNumber } from '../data/index';
import type { ChainOwn } from '../sim/boss/bombardier-la4';
import type { State } from '../sim/contract/index';
import { ticksOf } from '../sim/contract/ticks';
import { FLAG } from './sheets/words';

// A stunned helper is not necessarily lit. Follow the signature's helper id,
// including the short hold while the original blast is still on the floor.
export function cinderHuskOf(state: State, id: number, alpha = 0): number | undefined {
  const chain = state.boss?.own['bombardier.la4'] as ChainOwn | undefined;
  const husk = chain?.husks.find(k => k.id === id);
  if (!husk || husk.state === 'burst') return undefined;
  if (husk.state !== 'told') return 0;
  const h = state.hazards.find(h => h.id === husk.hazard);
  if (!h || h.phase !== 'tell' || state.clock.tick >= h.liveAt) return undefined;
  // If the opening loop adds time, hold the curl before the final swell.
  const span = h.tellAt === undefined ? ticksOf(settingNumber('dungroller.chain_tell_s')) : h.liveAt - h.tellAt;
  return Math.max(0, Math.min(1, 1 - (h.liveAt - state.clock.tick - alpha) / Math.max(1, span)));
}

const INK = 0x211312, COAL = 0x702713, FIRE = 0xff771c, HOT = 0xffdc79;

/** True replaces a helper body. The pop is additive to the ordinary live Landing. */
export function paintCinderHusk(it: WorldItem, sink: WorldSink): boolean {
  if (it.seen === 'spent' || it.line || it.edges) return false;
  const { x, y } = it;
  const still = (it.flags & FLAG.reduceMotion) !== 0;
  if (it.kind === 'enemy' && it.form === 'helper' && it.state === 'cinderHusk') {
    // BALANCE-feel PR15-3: the curled shell grows to 0.55 L across, not
    // the 2 L of its independent warning. Tucked plates expose hot seams.
    const r = .275 * (still ? 1 : .7 + .3 * it.t);
    sink.add('disc', x, y + r * .09, r, r * .88, 0, INK, 1);
    sink.add('disc', x, y, r * .97, r * .89, 0, INK, 1);
    sink.add('disc', x, y, r * .81, r * .74, 0, FIRE, 1);
    for (const side of [-1, 1]) {
      const a = side * .38;
      sink.add('disc', x + side * r * .39, y - r * .09, r * .28, r * .55, a, COAL, 1);
      sink.add('disc', x + side * r * .36, y - r * .21, r * .14, r * .32, a, FIRE, 1);
    }
    sink.add('disc', x, y + r * .43, r * .49, r * .32, 0, INK, 1);
    sink.add('disc', x, y + r * .41, r * .31, r * .16, 0, FIRE, 1);
    sink.add('disc', x, y - r * .35, r * .105, r * .28, 0, HOT, 1);
    return true;
  }
  if (it.kind !== 'hazard' || it.state !== 'cinderBurst' || it.form !== 'live' ||
      it.liveAt === undefined || it.endAt === undefined) return false;
  const now = sink.now ?? it.liveAt;
  if (now < it.liveAt || now >= it.endAt) return false;
  const p = still ? .5 : (now - it.liveAt) / (it.endAt - it.liveAt);
  // The shell splits apart; no additional filled disk or expanding warning.
  for (let j = 0; j < 6; j++) {
    const a = j * Math.PI / 3 + .2;
    const d = it.size * (.26 + .37 * p) * (j % 2 ? .76 : 1);
    const px = x + Math.cos(a) * d, py = y + Math.sin(a) * d;
    const size = it.size * (.24 - .11 * p);
    sink.add('diamond', px, py, size, size * .68, a, INK, 1);
    sink.add('diamond', px, py, size * .7, size * .4, a, j % 2 ? FIRE : HOT, 1);
  }
  return false;
}
