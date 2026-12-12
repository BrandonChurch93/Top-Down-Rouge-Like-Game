// A TIP OVER A BUTTON OF A LIST LIES ON NO WORDS (the keeper's row O2999; the lead's finding of Dec 10, 2026,
// 11:40 PM MT: "the notice Save code copied lies over the line under the save status in every after pane, words
// over words").
//
// THE FAULT. The planning lays a tip over its button and looks at nothing above it (research/round7/compose/
// screens/settings.py `tip_over`: the tooltip over the anchor, inside the room). Over Export save code stand the
// lines under the save status, and over them the save status' own plate, so the tip's plate cut those lines
// (`This sa[Save code copied.]e. Importing a code replaces it.`), the feet of the status' value on the iPad and
// the end of its label on the sideways phone at Text 125. The tip stands until the next press.
//
// THE PLAN keeps the tip where it is: game-plan/PACKS.md l.183, "The Settings row's answer stands in the tooltip
// over the button, as `Save code copied.` does over `EXPORT SAVE CODE`. That is the notice on this screen."
//
// PICK (rule 24; the plan names no place for what the tip covers), in two parts:
//   (a) THE LINES GIVE WAY. Where the tip's plate crosses the row of a line of the list that stands on no plate
//       (the lines under the save status; its row is its box down, across the whole list), that line and the
//       lines that stand with it under the same parent are not drawn while the tip stands: the notice takes the
//       room of the small print, whole, in every window alike, so no line is left cut and none stands alone or a
//       hand from the plate (the sideways phone, where the plate stood between the two lines). They are back
//       with the next press, as the tip leaves.
//   (b) THE PLATE'S OWN WORDS ARE KEPT WHOLE. Where the tip's plate lies on the ink of a word on a read plate
//       (the save status' label or value), the tip moves the least that clears it: across first, along its
//       button, its pointer staying where it points and on its plate; else down, its pointer's foot no lower
//       than the head of the button's words. Where neither clears it (the reason over the dead Import save
//       code of the sideways phone, a plate as wide as its button under a status as wide as the list) the word
//       gives way as a line does: a word half under a plate is the fault itself.
// Nothing of a file with no tip is touched. The ink across is the table of widths' (src/ui/own-words.ts); before
// the table has come a word's whole box is taken, and the app lays the screen again when it comes.
import type { LayoutElement, LayoutFile } from '../../layouts';
import { LINE_HEIGHT, saidBy, wordWidth } from '../../own-words';
import { sizeAt } from '../../text-size';

/** The head of the name the planning gives a tip (pipeline/compose/moments/settings.py `TIP`), and the kit's two parts of one. */
export const TIP = 'tip over ';
const PLATE = 'tooltip', POINTER = 'tooltip.pointer';
/** The role of a plate that is read, not pressed. */
const READ = 'read';
const HALF = 2;
const HAIR = 1e-6;
const [X, Y, W, H] = [0, 1, 2, 3] as const;
type Box = [number, number, number, number];
type Room = Pick<LayoutFile, 'shape' | 'text_scale'>;

interface Placed { el: LayoutElement; box: Box; up: LayoutElement[] }
/** Every element shown, with its box in the page's units (a list that scrolls moved by what its file says) and its parents. */
function placed(elements: LayoutElement[]): Placed[] {
  const out: Placed[] = [];
  const walk = (els: LayoutElement[], x: number, y: number, up: LayoutElement[]): void => {
    for (const el of els) {
      if (el.hidden === true || el.box === undefined) continue;
      const at: Box = [x + el.box[X]!, y + el.box[Y]!, el.box[W]!, el.box[H]!];
      out.push({ el, box: at, up });
      const list = el as { clip?: string; scroll?: number };
      walk(el.children ?? [], at[X], at[Y] - (list.clip === undefined ? 0 : list.scroll ?? 0), [...up, el]);
    }
  };
  walk(elements, 0, 0, []);
  return out;
}
const laps = (a: Box, b: Box): boolean => a[X] < b[X] + b[W] - HAIR && b[X] < a[X] + a[W] - HAIR && a[Y] < b[Y] + b[H] - HAIR && b[Y] < a[Y] + a[H] - HAIR;
/** Two boxes share a row: they lap down, wherever they stand across. */
const crosses = (a: Box, b: Box): boolean => a[Y] < b[Y] + b[H] - HAIR && b[Y] < a[Y] + a[H] - HAIR;
const hasWords = (el: LayoutElement): boolean => el.text_key !== undefined || el.text !== undefined;
const pressed = (el: LayoutElement): boolean => el.role !== undefined && el.role !== READ;
/** The ink of a word across, in its box as it is aligned; its whole box where the words are wider than it or the table does not hold them. */
function ink(p: Placed, file: Room): Box {
  const wide = wordWidth(p.el, file, saidBy(p.el));
  if (wide === null || wide >= p.box[W]) return p.box;
  const start = p.el.align === 'left' ? p.box[X] : p.el.align === 'right' ? p.box[X] + p.box[W] - wide : p.box[X] + (p.box[W] - wide) / HALF;
  return [start, p.box[Y], wide, p.box[H]];
}

/**
 * Lay every tip of a file clear of the words it lay on (the two parts of the PICK above). Returns the words that
 * gave way. A tip is a top-level element named as the planning names one, with the kit's plate and pointer; its
 * button is the control of a list that scrolls under the pointer's middle, the nearest to the pointer's foot.
 */
export function clearTips(elements: LayoutElement[], file: Room): LayoutElement[] {
  const gone: LayoutElement[] = [];
  for (const tip of elements) {
    if (tip.hidden === true || tip.box === undefined || !tip.name.startsWith(TIP)) continue;
    const plate = (tip.children ?? []).find((k) => k.part === PLATE && k.box !== undefined);
    const pointer = (tip.children ?? []).find((k) => k.part === POINTER && k.box !== undefined);
    if (plate === undefined || pointer === undefined) continue;
    const all = placed(elements);
    const at = (el: LayoutElement): Box => [tip.box![X]! + el.box![X]!, tip.box![Y]! + el.box![Y]!, el.box![W]!, el.box![H]!];
    const mid = at(pointer)[X] + at(pointer)[W] / HALF, foot = at(pointer)[Y] + at(pointer)[H];
    // The tip's button and its list.
    let button: Placed | null = null;
    for (const c of all) {
      const list = c.up[0] as (LayoutElement & { clip?: string }) | undefined;
      if (list?.clip === undefined || !pressed(c.el) || c.el.part === undefined || !(c.box[X] <= mid && mid <= c.box[X] + c.box[W])) continue;
      if (button === null || Math.abs(c.box[Y] - foot) < Math.abs(button.box[Y] - foot)) button = c;
    }
    if (button === null) continue;
    const list = all.find((p) => p.el === button!.up[0])!;
    const worded = all.filter((p) => p.up[0] === list.el && hasWords(p.el) && p.el.role === undefined && p.el.part === undefined && !p.up.some(pressed));
    const onPlate = (p: Placed): boolean => p.up.some((u) => u.part !== undefined);

    // (b) The read plate's own words: across first, else down.
    const plated = worded.filter(onPlate);
    const kept = plated.map((p) => ink(p, file));
    const clear = (box: Box): boolean => !kept.some((k) => laps(k, box));
    const was = at(plate);
    if (!clear(was)) {
      // Across: the plate stays in the list's room and over its pointer, which stays where it points.
      const least = Math.max(list.box[X], at(pointer)[X] + at(pointer)[W] - was[W]), most = Math.min(list.box[X] + list.box[W] - was[W], at(pointer)[X]);
      const stops = [...kept.flatMap((k) => [k[X] - was[W], k[X] + k[W]])].filter((x) => x >= least - HAIR && x <= most + HAIR && clear([x, was[Y], was[W], was[H]]));
      const head = button.box[Y] + (button.box[H] - sizeAt(button.el, file) * LINE_HEIGHT) / HALF;
      const drops = kept.map((k) => k[Y] + k[H] - was[Y]).filter((d) => d > HAIR && foot + d <= head + HAIR && clear([was[X], was[Y] + d, was[W], was[H]]));
      if (stops.length > 0) {
        const to = stops.reduce((a, b) => (Math.abs(b - was[X]) < Math.abs(a - was[X]) ? b : a));
        const by = to - was[X];
        tip.box = tip.box.map((n, i) => (i === X ? n + by : n));
        pointer.box = pointer.box!.map((n, i) => (i === X ? n - by : n));
      } else if (drops.length > 0) {
        const by = Math.min(...drops);
        tip.box = tip.box.map((n, i) => (i === Y ? n + by : n));
      } else {
        for (const [i, p] of plated.entries()) if (laps(kept[i]!, was)) { p.el.hidden = true; gone.push(p.el); }
      }
    }

    // (a) The lines on no plate whose row the plate crosses give way, with the lines that stand with them.
    const now = at(plate);
    const loose = worded.filter((p) => !onPlate(p));
    const parents = new Set(loose.filter((p) => crosses(p.box, now)).map((p) => p.up[p.up.length - 1]));
    for (const p of loose) if (parents.has(p.up[p.up.length - 1])) { p.el.hidden = true; gone.push(p.el); }
  }
  return gone;
}
