import type { WorldItem, WorldSink } from '../../contracts/world';
import type { PictureSink } from '../../scenes/level/table';
import type { Hazard } from '../../sim/contract/types';
import { settingNumber } from '../../data/index';
import { paintNumbers } from '../marks/numbers';
import { frameInfo } from '../sheets/pack';
import type { QuarrelFacts } from './shots';

// Bare-Wing Volley keeps the full flight in its mark, not its swept hitbox.
// Slab Shard is a whole once capsule: interpolating it afresh every tick
// would replay the entire flight. Use the live interval once in both cases.
export function bossLane(h: Hazard, now: number, alpha: number) {
  if (h.owner !== 'boss' || h.phase !== 'live' || h.shape.kind !== 'capsule' || h.endAt <= h.liveAt) return null;
  const by = h.attack === 'Bare-Wing Volley' ? 'enemy_la2_hollowmoon_owl'
    : h.attack === 'Slab Shard' ? 'enemy_la6_ember_wyrm' : null;
  if (!by || h.mouth || h.flown !== undefined) return null;
  const { x0, y0, x1, y1, r } = h.attack === 'Bare-Wing Volley' && h.mark?.kind === 'boltLine'
    && h.mark.shape.kind === 'capsule' ? h.mark.shape : h.shape;
  const dx = x1 - x0, dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  if (!(len > 0)) return null;
  const t = Math.max(0, Math.min(1, (now + alpha - h.liveAt) / (h.endAt - h.liveAt)));
  return {
    by, form: h.phase, size: r, angle: Math.atan2(dy, dx),
    x: x0 + dx * t, y: y0 + dy * t, x2: x0, y2: y0,
    from: { x: x0, y: y0 }, flown: len * t,
    lineEnd: { x: x1 + dx * r / len, y: y1 + dy * r / len },
  };
}

export function flickMissile(by: string | undefined) {
  switch (by) {
    case 'enemy_la2_reliquary_hart': return 'stone';
    case 'enemy_la7_hob_horse_thief': return 'pin';
    case 'enemy_la8_treasury_chariot': return 'dart';
    default: return null;
  }
}

// Use the same common atlas and figure as the shared knife wind-up, the
// rime javelineer's icicle, the banded gilt dart and the Wyrm's hot coal.
export function bossPiece(it: WorldItem, frames: { LEG_KNIFE: string; JAVELIN: string; CHIME: string; CINDER: string }): string | null {
  if (it.kind !== 'shot') return null;
  if (flickMissile(it.by) === 'dart') return frames.CHIME;
  switch (it.by) {
    case 'enemy_la5_mammoth_bull': return frames.JAVELIN;
    // Slag Fan, Cinder Bead and Furnace Fan all loose molten bolts.
    case 'enemy_la6_ruin_arbalester':
    case 'enemy_la6_ember_wyrm': return frames.CINDER;
    case 'enemy_la3_toadback_smuggler':
    case 'enemy_la4_gold_thief_on_a_sand_strider':
    case 'enemy_la5_draugr_sled_robber':
    case 'enemy_la6_ashen_tithe_rider': return frames.LEG_KNIFE;
    default: return null;
  }
}

interface Flight {
  drawnAt(x: number, y: number, f: QuarrelFacts): { x: number; y: number; height: number };
  layShadow(item: WorldItem, sink: WorldSink): void;
  layTail(item: WorldItem, sink: WorldSink, f: QuarrelFacts, at: { x: number; y: number }, len: number, wide: number, colour: number): void;
  lineWidths(sink: WorldSink, highlight: boolean): { dark: number; bright: number };
  heldBack(item: WorldItem, at: { x: number; y: number; height: number }, cos: number, sin: number, lead: number): number;
}

// The common stone is a runed medallion, not kicked gravel.
export function bossFlight(it: WorldItem, sink: WorldSink, f: QuarrelFacts, flight: Flight): boolean {
  if (it.kind !== 'shot' || !(it.size > 0)) return false;
  const kind = it.by === 'enemy_la2_hollowmoon_owl' ? 'quill' : flickMissile(it.by);
  if (!kind || kind === 'dart') return false;
  const n = paintNumbers(sink.highlightAttacks, sink.markPalette);
  const { bright, dark } = flight.lineWidths(sink, n.highlight);
  const c = Math.cos(f.way), s = Math.sin(f.way);
  const shape = flightShape(kind, it.size);
  const { half, w } = shape;
  const at = flight.drawnAt(it.x, it.y, f);
  const back = flight.heldBack(it, at, c, s, half);
  const x = at.x - c * back, y = at.y - s * back;
  flight.layShadow(it, sink);
  flight.layTail(it, sink, { ...f, travelled: Math.max(0, f.travelled - back) }, { x, y }, half * 2, w * 2, n.palette.core);
  flightBody(sink, shape, x, y, f.way, { dark, bright, rim: n.palette.rim, light: n.palette.bright });
  return true;
}

export function flightShape(kind: 'stone' | 'quill' | 'pin', size: number) {
  const half = Math.min(settingNumber('shot_body_max_len_L') / 2, size * (kind === 'stone' ? 1.34 : 2.4));
  const w = size * (kind === 'stone' ? 1 : kind === 'quill' ? 0.78 : 0.56);
  return { kind, half, w };
}

const feathers = ['field-la2/enemy_la2_hollowmoon_owl', 'field-la2-dread/enemy_la2_hollowmoon_owl'];
const pins = ['field-la7/enemy_la7_hob_horse_thief_open', 'field-la7-dread/enemy_la7_hob_horse_thief_open'];

function paintedCore(sink: WorldSink & Pick<PictureSink, 'part'>, shape: ReturnType<typeof flightShape>,
  x: number, y: number, way: number): boolean {
  if (!sink.part || shape.kind === 'stone') return false;
  const { half, w } = shape;
  const quill = shape.kind === 'quill';
  const key = (quill ? feathers : pins).find(name => frameInfo(name));
  const art = key && frameInfo(key);
  if (!key || !art || art.w !== 320 || art.h !== (quill ? 223 : 290)) return false;
  if (quill) {
    // The fourth left primary points left in the atlas. Its entire
    // window fits the existing ellipse (.80² + .58² < 1).
    const a = .8*half, b = .58*w;
    sink.part(key, x, y, -art.w*2*a/48, art.h*2*b/15, way, 0xffffff, 1,
      24/art.w, 55.5/art.h, false, x-a, y-b, x+a, y+b);
  } else {
    // Separate the straight silver shaft from the fan below the muzzle.
    // Take the free round head on its own so it stays on the rear boss.
    const a = half - w/2, b = .44*w;
    const cx = x + Math.cos(way)*.36*w, cy = y + Math.sin(way)*.36*w;
    sink.part(key, cx, cy, -art.w*2*a/21, art.h*2*b/4, way, 0xffffff, 1,
      259.5/art.w, 198/art.h, false, cx-a, cy-b, cx+a, cy+b);
    const hx = x - Math.cos(way)*(half-w), hy = y - Math.sin(way)*(half-w);
    const r = .68*w;
    sink.part(key, hx, hy, art.w*2*r/5, art.h*2*r/4, way, 0xffffff, 1,
      249.5/art.w, 221/art.h, false, hx-r, hy-r, hx+r, hy+r);
  }
  return true;
}

// Only a live shot wears the two danger outlines. The hand-to-root leg
// shares the same painted core, without borrowing a shot's warning.
export function flightBody(sink: WorldSink, shape: ReturnType<typeof flightShape>, x: number, y: number, way: number,
  edge?: { dark: number; bright: number; rim: number; light: number }): void {
  const { half, w, kind } = shape;
  const stone = kind === 'stone', quill = kind === 'quill';
  const c = Math.cos(way), s = Math.sin(way);
  const ink = 0x261f32, bone = 0xfff4ce;
  const body = (grow: number, colour: number): void => {
    if (stone || quill) sink.add('disc', x, y, half + grow, w + grow, way, colour, 1);
    else {
      sink.add('box', x, y, 2 * (half + grow), 1.35 * w + 2 * grow, way, colour, 1);
      sink.add('disc', x - c * (half - w), y - s * (half - w), w + grow, w + grow, 0, colour, 1);
    }
  };
  if (edge) {
    body(edge.dark + edge.bright, edge.rim);
    body(edge.bright, edge.light);
  }
  body(0, ink);
  if (paintedCore(sink, shape, x, y, way)) return;
  if (stone) {
    sink.add('box', x, y, 1.34 * half, 1.16 * w, way + 0.22, 0x837e78, 1);
    sink.add('tri', x, y, 1.44 * half, w, way - 0.35, 0xe1d3af, 1);
  } else if (quill) {
    sink.add('disc', x, y, half * 0.91, w * 0.79, way, bone, 1);
    for (const d of [-0.49, -0.12, 0.25]) {
      sink.add('box', x + c * half * d, y + s * half * d, half * 0.16, 1.44 * w, way - 0.32, 0x644e58, 1);
    }
    sink.add('box', x, y, half * 1.9, w * 0.27, way, bone, 1);
  } else {
    sink.add('tri', x, y, 1.92 * half, w, way, 0xd9edf7, 1);
    sink.add('disc', x - c * (half - w), y - s * (half - w), w * 0.69, w * 0.69, 0, 0xabbecd, 1);
  }
}
