import type { WorldPainter } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { attackOf } from './clip';
import { bodyRadiusL, drawnLengthL, paintedAs } from './plan';
import { regularBody, regularPainter } from './regular';

const kin = new Map([
  ['enemy_la1_giant_boar_raider', 'boar-raider'],
  ['enemy_la1_giant_gargoyle_hound', 'gargoyle-hound'],
  ['enemy_la1_giant_battering_rammer', 'battering-rammer'],
]);
const painters = new Map<string, WorldPainter>();

/** Only after normal lookup and sight. Cache the clip tables, never sheet residency. */
export function keepGiantPainter(look: string, form: string): WorldPainter | null {
  if (form !== 'giant') return null;
  const family = kin.get(look);
  if (!family) return null;
  const part = 'body-la1-' + family;
  if (!frameInfo(part + '/move-1')) return null;
  const cached = painters.get(look);
  if (cached) return cached;

  const body = regularBody(look.replace('_giant_', '_'), part);
  // The three regulars have different drawn lengths even at equal foot radii.
  const baseRadius = bodyRadiusL('Giant') * body.drawnL / drawnLengthL('Giant');
  const paint = paintedAs(form, regularPainter(body, frameInfo, baseRadius));
  const attack = attackOf(body.clips, undefined)!;
  const painter: WorldPainter = (item, sink) => {
    const { state, stateSince, until } = item;
    const phase = state === 'crouch' ? 'tell' : state === 'slam' ? 'strike' :
      state === 'recovery' || state === 'wallStun' ? 'recover' : state;
    if (phase !== 'tell' && phase !== 'strike' && phase !== 'recover') return paint(item, sink);
    const clip = phase === 'tell' ? attack.windup : phase === 'strike' ? attack.strike : attack.recovery;
    // Use the giant's phase clock. The regular's shorter tell must not hold
    // its first key until the last fraction of the giant's warning.
    const now = sink.now ?? 0;
    const left = until !== undefined && stateSince !== undefined && until > stateSince
      ? (until - now) / (until - stateSince) : 1;
    paint({ ...item, state: phase, until: now + left * clip.ticks }, sink);
  };
  painters.set(look, painter);
  return painter;
}
