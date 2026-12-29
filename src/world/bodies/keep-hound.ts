import type { WorldPainter, WorldSink } from '../../contracts/world';
import { frameInfo } from '../sheets/pack';
import { attackOf } from './clip';
import { bodyRadiusL, drawnLengthL, paintedAs } from './plan';
import { regularBody, regularPainter, type FrameBook } from './regular';

const hound = 'enemy_la1_gargoyle_hound';
const part = 'body-la1-gargoyle-hound';
const rescue = 'rescue-la1/' + part + '/';
const painters = new Map<string, WorldPainter>();

// Keep the regular clip clock and its recoil, squash and fade. Only substitute
// whole cuts: the small atlas has baked edges and no separate head layers.
function cut(name: string): string {
  if (!name.startsWith(part + '/')) return name;
  const key = name.slice(part.length + 1);
  if (key.startsWith('windup-')) return rescue + 'windup-3';
  if (key.startsWith('strike-')) return rescue + 'strike-1';
  if (key.startsWith('death-')) return rescue + 'death-3';
  if (/^(move|idle|hit|arrival|recovery)-/.test(key)) return rescue + 'move-1';
  return name;
}

const book: FrameBook = name => {
  // Let regularPainter fit the plain cut to the elite and build its gold rim.
  if (name.startsWith(part + '-elite/')) return null;
  const key = cut(name);
  if (key === name) return name.startsWith(part + '/') ? null : frameInfo(name);
  const f = frameInfo(key);
  return f && !f.baked ? { ...f, baked: true } : f;
};

function makePainter(form: string): WorldPainter {
  const elite = form === 'elite', giant = form === 'giant';
  const body = regularBody(hound, elite ? part + '-elite' : part, elite);
  const radius = giant ? bodyRadiusL('Giant') * body.drawnL / drawnLengthL('Giant') : 0;
  const paint = paintedAs(form, regularPainter(body, book, radius));
  const attack = attackOf(body.clips, undefined)!;
  return (item, sink) => {
    // The pulse and the elite outline sample the same silhouette as the body.
    // The jaw meshes for S2/S3 do not fit the resident S1.
    const mapped: WorldSink = {
      ...sink,
      add: (...args) => sink.add(...args),
      picture: (name, ...args) => {
        if (name.startsWith(part + '/strike-')) args[11] = undefined;
        sink.picture(cut(name), ...args);
      },
      shapeOf: (name, ...args) => sink.shapeOf?.(cut(name), ...args),
    };
    if (!giant) return paint(item, mapped);
    const { state, stateSince, until } = item;
    const phase = state === 'crouch' ? 'tell' : state === 'recovery' ? 'recover' : state;
    if (phase !== 'tell' && phase !== 'strike' && phase !== 'recover') return paint(item, mapped);
    // Stretch the regular motion over the giant's own Pounce Chain phase.
    const now = sink.now ?? 0;
    const left = until !== undefined && stateSince !== undefined && until > stateSince
      ? (until - now) / (until - stateSince) : 1;
    const clip = phase === 'tell' ? attack.windup : phase === 'strike' ? attack.strike : attack.recovery;
    paint({ ...item, state: phase, until: now + left * clip.ticks }, mapped);
  };
}

/** Last resident option after the roster and the matching plain-family painters. */
export function keepHoundFallback(look: string, form: string): WorldPainter | null {
  if (form === 'giant' ? look !== 'enemy_la1_giant_gargoyle_hound'
    : look !== hound || !['regular', 'event', 'helper', 'elite'].includes(form)) return null;
  if (!frameInfo(rescue + 'move-1')) return null;
  let paint = painters.get(form);
  if (!paint) {
    paint = makePainter(form);
    painters.set(form, paint);
  }
  return paint;
}
