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
import { ringScreenWidthPx } from './plan';
import { eliteLines, veteranBit } from './regular';

/** What a body's folder keeps beside its sheet. */
export interface TopFile { readonly part: string; readonly topL: number }

/** Every assets-src/body-<id>/top.json there is, by its part. */
const FILES = import.meta.glob<TopFile>('../../../assets-src/body-*/top.json', { eager: true, import: 'default' });
const KEPT: ReadonlyMap<string, number> = new Map(Object.values(FILES).map((f) => [f.part, f.topL] as const));

/** One line of the big bodies' own numbers (src/world/bodies/big/index.ts, `TOPS`), read where it stands. */
export interface TopLine { readonly look: string; readonly form: string; readonly topL: number }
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
 * undefined: a body with no painted keys (the scene's stand-in).
 */
export function bodyTopL(look: string, form: string): number | undefined {
  const own = PAINTED.find((b) => b.id === look && b.forms.includes(form));
  if (own) return KEPT.get(own.part);
  return topAmong(Object.values(BIG).flatMap((m) => m.TOPS ?? []), look, form);
}

/**
 * The same for one item in one window: `bodyTopL` and, on an elite, how far its outermost line by code stands
 * past the body's own dark edge there (the elite rim; on a veteran the veteran ring outside it), read from the
 * sink as the painter reads it (regular.ts). It is the same in every pose of that body in that window.
 * undefined: a body with no painted keys.
 */
export function bodyTopOf(item: WorldItem, sink: WorldSink): number | undefined {
  const top = bodyTopL(item.look, item.form);
  if (top === undefined) return undefined;
  const own = PAINTED.find((b) => b.id === item.look && b.forms.includes(item.form));
  if (!own || own.elite !== true) return top;
  const lines = eliteLines(), bit = veteranBit();
  const win = sink as { readonly widthPx?: number; readonly heightPx?: number; readonly capRow?: string };
  const worn = bit !== 0 && (item.flags & bit) !== 0 ? lines.ring(ringScreenWidthPx(win.widthPx ?? 0, win.heightPx ?? 0, win.capRow)) : lines.rim;
  const pixelL = sink.pixelL ?? 0;
  return top + Math.max(0, ...worn.map((line) => (pixelL > 0 ? line.px * pixelL : line.l)));
}
