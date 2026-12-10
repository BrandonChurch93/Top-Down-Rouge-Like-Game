// How high a painted body is drawn over its ground point: one number a body, for whoever lays a mark over
// its head (the scene's health bar: the lead's order of Dec 3, 2026, 2:35 PM MT). A raised weapon stands
// above the class's drawn length (game-plan/BALANCE-feel.md l.233 to l.242), so the drawn length is not it.
//
// The number is kept beside the body's sheet, assets-src/<part>/top.json (`topL`), and is no number typed by
// hand: tests/world/bodies/top.test.ts makes it from the frames of the packed sheet and the painter's own
// poses (BODIES_WRITE=1 writes it) and fails where the kept number parts from them.
import type { WorldItem, WorldSink } from '../../contracts/world';
import type { BodyLine } from './index';
import { PAINTED } from './index';
import { LORD_FORM, LORDS } from './lord';
import lordTops from './lord-tops.json';
import { eliteLines, veteranBit } from './regular';

/** What a body's folder keeps beside its sheet. */
export interface TopFile { readonly part: string; readonly topL: number }

/** Every assets-src/body-<id>/top.json there is, by its part. */
const FILES = import.meta.glob<TopFile>('../../../assets-src/body-*/top.json', { eager: true, import: 'default' });
const KEPT: ReadonlyMap<string, number> = new Map(Object.values(FILES).map((f) => [f.part, f.topL] as const));

/**
 * A LORD'S NUMBER (the mapper's row O1604, "the lord's `top`"): a lord is no line of PAINTED and none of the big
 * bodies', so the name answered nothing for him. Made and held by tests/world/bodies/lord-top.test.ts, from the
 * frames of his packed sheet and every pose of his painter (lord.ts), as a regular's is.
 * PICK (l.5 above keeps a body's number beside its sheet, assets-src/<part>/top.json; a lord's part is its
 * painter's folder and not this one's, rule 47 of how we work): a lord's number is kept in this folder,
 * src/world/bodies/lord-tops.json, by his part. To undo: his top.json in his part's folder with its owner's
 * yes; KEPT reads it there already, and `lordTopL` asks KEPT by his part.
 * He is drawn at his part's own size whatever his item's radius and wears no line by code (lord.ts,
 * lordPainter), so it is one number in every window.
 */
const LORD_KEPT: ReadonlyMap<string, number> = new Map((lordTops as { tops: readonly TopFile[] }).tops.map((t) => [t.part, t.topL] as const));
function lordTopL(look: string, form: string): number | undefined {
  if (form !== LORD_FORM) return undefined;
  const lord = LORDS.find((l) => l.id === look);
  return lord ? LORD_KEPT.get(lord.part) : undefined;
}

/**
 * One line of the big bodies' own numbers (src/world/bodies/big/index.ts, `TOPS`), read where it stands.
 * `ring`: this body's painter lays the veteran ring by code outside its painted rim where its item says
 * veteran (the Ironclad Captain, big/elite.ts); a line without it wears none whatever its item says (a giant,
 * a boss). `radiusL`: the radius its keys were painted for, where the painter draws a body the rules made
 * larger larger by that share (big/index.ts, bigTopL). Both are read where a line gives them (O1143).
 */
export interface TopLine { readonly look: string; readonly form: string; readonly topL: number; readonly ring?: boolean; readonly radiusL?: number }
const BIG = import.meta.glob<{ BODIES?: readonly BodyLine[]; TOPS?: readonly TopLine[] }>('./big/index.ts', { eager: true });

/** The number among `lines` of the body `look` in the form `form`; undefined where none is given. */
export function topAmong(lines: readonly TopLine[], look: string, form: string): number | undefined {
  return lines.find((l) => l.look === look && l.form === form)?.topL;
}

/**
 * The highest drawn top of the painted body `look` in the form `form`, in L above its ground point (the item's
 * place) at the size it is drawn: over every key of its sheet, in every pose the painter gives it (the code's
 * stretch and lean, an elite's head on its way), with its outline pair and the flash of a hit. One number for
 * every pose, so that a mark laid above it does not hop.
 * Not in it: the lines by code round an elite (`bodyTopOf` adds them: they are whole device px and so a
 * different length in L in each window), the contact shadow, and the ice block of a Freeze (ice.ts).
 * A lord (lord.ts, LORDS, in the form LORD_FORM): his kept number (lordTopL).
 * undefined: a body with no painted keys (the scene's stand-in).
 */
export function bodyTopL(look: string, form: string): number | undefined {
  const own = PAINTED.find((b) => b.id === look && b.forms.includes(form));
  if (own) return KEPT.get(own.part);
  const lord = lordTopL(look, form);
  if (lord !== undefined) return lord;
  return topAmong(Object.values(BIG).flatMap((m) => m.TOPS ?? []), look, form);
}

/**
 * A big body's line for one item in one window: its top at the item's size (the painter's own share: the
 * item's size over the radius the keys were painted for, 1 where either is not given) and, on a line that
 * wears the veteran ring, where the item says veteran, how far the ring's outermost line stands past the
 * painted rim: whole device px where the sink gives a pixel's length, else the line's length in L at the
 * body's share (big/elite.ts lays it so).
 */
export function topOfLine(line: TopLine, item: WorldItem, sink: WorldSink): number {
  const scale = line.radiusL !== undefined && line.radiusL > 0 && item.size > 0 ? item.size / line.radiusL : 1;
  const top = line.topL * scale, bit = veteranBit();
  if (line.ring !== true || bit === 0 || (item.flags & bit) === 0) return top;
  const lines = eliteLines(), rim = lines.rim[0], ring = lines.ring[0];
  if (!rim || !ring) return top;
  const pixelL = sink.pixelL ?? 0;
  return top + Math.max(0, pixelL > 0 ? (ring.px - rim.px) * pixelL : (ring.l - rim.l) * scale);
}

/**
 * The same for one item in one window: `bodyTopL` and, on an elite, how far its outermost line by code stands
 * past the body's own dark edge there (the elite rim; on a veteran the veteran ring outside it), read from the
 * sink as the painter reads it (regular.ts). It is the same in every pose of that body in that window.
 * A big body (./big/): its own line, as `topOfLine` says.
 * undefined: a body with no painted keys.
 */
export function bodyTopOf(item: WorldItem, sink: WorldSink): number | undefined {
  const own = PAINTED.find((b) => b.id === item.look && b.forms.includes(item.form));
  if (!own) {
    // a lord: his one number, at his part's own size, with no line
    const lord = lordTopL(item.look, item.form);
    if (lord !== undefined) return lord;
    // a big body's own line: at the item's size, with the veteran ring where its line wears one (topOfLine)
    const line = Object.values(BIG).flatMap((m) => m.TOPS ?? []).find((l) => l.look === item.look && l.form === item.form);
    return line ? topOfLine(line, item, sink) : undefined;
  }
  const top = KEPT.get(own.part);
  if (top === undefined) return undefined;
  if (own.elite !== true) return top;
  const lines = eliteLines(), bit = veteranBit();
  const worn = bit !== 0 && (item.flags & bit) !== 0 ? lines.ring : lines.rim;
  const pixelL = sink.pixelL ?? 0;
  return top + Math.max(0, ...worn.map((line) => (pixelL > 0 ? line.px * pixelL : line.l)));
}
