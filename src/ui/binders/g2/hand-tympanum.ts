// O2673 (1), H1/H6, 037:4, 038:2–5. A first, stationary keyboard or controller
// hand only. Borrow Balcony's validated, freshly bound faces, dial and
// focus reading. Keep every card width. The lesson, not a free corner
// of the screen, determines where this stack can start.
import styles from '../../../data/ui/styles.json';
import inputs from '../../lay-hand.inputs.json';
import { HAND_STANDARD } from '../../flow';
import { loadedLayout, type LayoutElement as El, type LayoutFile } from '../../layouts';
import { LiveLesson } from '../../run-moments';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, saidBy, wordWidth } from '../../own-words';
import { inkAir, kitInset } from '../../sheet-inset';
import { sizeAt } from '../../text-size';
import { unitsPerPt } from '../../window-rule';
import { handRoom, handRoomPct } from '../first-hand-lesson';
import { handCards } from '../hand-parts';
import { FIRST_CARD, HAND_MOMENTS, platesOf } from '../teach_captions';
import { balconyRail, handBalcony, openingBalcony } from './hand-balcony';
import { captureHandFaces } from './hand-face';

type Frame = Parameters<typeof handBalcony>[0];
const pt = unitsPerPt('computer');
const gap = inputs.rule.rows_clear_pt * pt;
const { offset, dark_w, gold_w } = styles.focus_ring;
const rim = offset + dark_w + gold_w;
const pad = inputs.picks.plate_pad_pt[1] * pt;
const foot = (b: number[]) => b[1] + b[3];
const apart = (a: number[], b: number[]) => foot(a) + gap <= b[1] || foot(b) + gap <= a[1]
  || a[0] + a[2] + gap <= b[0] || b[0] + b[2] + gap <= a[0];

// Prefer the existing full-width lines. Only when a gain AND its
// explanation wrap, give each a share of the row proportional to its
// actual advance. Charge both columns the taller paragraph's height.
function mountRow(file: LayoutFile, gain: El, benefit: El) {
  if (!gain.box || !benefit.box || gain.box[0] !== benefit.box[0] || gain.box[2] !== benefit.box[2]) return false;
  if (gain.lines === 1 || benefit.lines === 1) return true;
  const a = wordWidth(gain, file), b = wordWidth(benefit, file);
  if (!a || !b) return false;
  const [x, y, width] = gain.box;
  const gutter = inputs.picks.plate_pad_pt[0] * pt;
  const left = Math.floor((width - gutter) * a / (a + b));
  const old = foot(benefit.box);
  for (const el of [gain, benefit]) {
    const w = el === gain ? left : width - left - gutter;
    const line = sizeAt(el, file) * (el.line_height ?? LINE_HEIGHT);
    if (!(w > 0 && line > 0)) return false;
    el.box = [el === gain ? x : x + left + gutter, y, w, line];
    const said = saidBy(el);
    const lines = linesTold(el, file, said);
    if (!lines?.length || !lines.every(l => (wordWidth(el, file, l) ?? Infinity) <= w)) return false;
    el.lines = lines.length;
    el.box[3] = Math.ceil(line * lines.length);
    if (foot(el.box) >= old || JSON.stringify(linesTold(el, file, said)) !== JSON.stringify(lines)) return false;
  }
  return true;
}

// A single invariant depth for all seven readings. Inset to capital
// and baseline, not to the invisible air already in the line. Keep
// the whole owner stroke outside even the line box.
function band(strip: El) {
  if (!strip.box || !strip.children) return false;
  const [bar, ...words] = strip.children;
  if (!bar?.box || !words.length || bar.box[3] !== gold_w) return false;
  const below = bar.box[1] !== 0;
  const first = words[0], h = first.box?.[3];
  if (!h || !words.every(w => w.box && w.box[3] === h && w.lines === 1 && w.style === first.style
    && w.size === first.size && w.scales === first.scales && w.line_height === first.line_height)) return false;
  return { words, h, bar: bar.box, below };
}

/** Proposal before keyOf/prepareHand only. Never install while a press
 * is outstanding. Null is not a new geometry or a lesson receipt. */
export function handTympanum(f: Frame): LayoutFile | null {
  const file = handBalcony(f);
  return file && finish(f, file);
}

// Portico owns the physical mouse and checks a held page's targets.
// Do not pass a pointer through the keyboard/controller landing rail.
export function mouseTympanum(f: Frame): LayoutFile | null {
  const file = handBalcony(f, true);
  return file && finish(f, file);
}

/** Finish an already validated Balcony rebind, including a held landing. */
export function tympanumRail() {
  return balconyRail(finish);
}

// Only the ordinary, untouched opening. The presenter uses its own rail
// and must never inherit this projection after a failed seal.
export function ordinaryTympanum(source: LayoutFile, carried: LayoutFile, state: NonNullable<Frame['state']>,
  ui: Frame['ui'], sibling: Frame['sibling']): LayoutFile | null {
  const hand = state.run.overlay;
  if (source.screen_id !== HAND_STANDARD.id || source.shape !== 'computer' || source.text_scale !== 1.5
    || hand?.kind !== 'hand' || hand.handNo !== 1 || hand.op !== 1 || ui.handFocus || ui.handDetail
    || ui.handMoment?.name !== 'rest' || ui.lesson?.device !== 'controller') return null;
  const room = LiveLesson.geometry(ui.lesson, state, ui);
  if (!room?.bayButtons || room.textPct !== 150) return null;
  const get = (m: string, pct = room.textPct) => loadedLayout('teach_captions', m, source.shape, pct);
  const f = { source, carried, state, ui, sibling, screen: HAND_STANDARD, layout: room.layout,
    first: get(HAND_MOMENTS.first), second: get(HAND_MOMENTS.second), base: get(HAND_MOMENTS.first, handRoomPct()) };
  const file = openingBalcony(f);
  return file && arrange(f, file);
}

function finish(f: Frame, file: LayoutFile): LayoutFile | null {
  const fitted = arrange(f, file);
  return fitted && f.current(f) ? fitted : null;
}

function arrange(f: Pick<Frame, 'first' | 'base' | 'state' | 'ui'>, file: LayoutFile): LayoutFile | null {
  if (!f.first || !f.base || !f.state) return null;
  const held = platesOf(structuredClone(f.first.elements));
  const borrowed = platesOf(file.elements);
  if (held.length !== 1 || borrowed.length !== 2) return null;
  const { plate, lines } = held[0], line = lines[0];
  const box = plate.box, room = handRoom(f.base);
  if (!box || !room || !line?.box || lines.length !== 1 || line.text_key !== FIRST_CARD
    || (wordWidth(line, file) ?? Infinity) > line.box[2]) return null;
  // Keep the original plate and studs. Centre only the actual one-line
  // box within the held writing area, so its own rectangle stays inside.
  const height = Math.ceil(sizeAt(line, file) * (line.line_height ?? LINE_HEIGHT));
  line.box[1] += (line.box[3] - height) / 2;
  line.box[3] = height;
  line.lines = 1;
  const ink = inkAir(line, file);
  if (linesTold(line, file, saidBy(line))?.length !== 1 || line.box[1] < 0 || foot(line.box) > box[3]
    || Math.min(line.box[1] + ink.over, box[3] - foot(line.box) + ink.under) < kitInset(plate, file)) return null;
  const cards = handCards(file.elements);
  const offers = captureHandFaces(f.state);
  const strip = file.elements.find(e => e.name === 'detail strip');
  const pill = file.elements.find(e => e.name === 'head pill')?.box;
  const tools = file.elements.filter(e => e.kind === 'tool');
  const read = strip && band(strip);
  if (!strip?.box || !pill || !read || !cards.length || cards.length !== offers.length || !tools.length) return null;
  const hud = file.elements.slice(0, file.elements.findIndex(e => e.name === 'head plate') + 1);
  if (!hud.length || hud.some(e => !e.hidden && e.box && !e.dim && !apart(e.box, box)
    && (e.name === 'head plate' || e.name === 'Pause' || e.part?.startsWith('slot.hud')))) return null;
  const { over, under } = inkAir(read.words[0], file);
  const depth = Math.ceil(read.h + 2 * (gold_w + Math.max(0, pad - Math.min(over, under))));
  for (const w of read.words) w.box![1] = (depth - read.h) / 2;
  read.bar[1] = read.below ? depth - gold_w : 0;
  strip.box[3] = depth;
  // Preserve the proven frame tail of the deepest former paragraph.
  const kids = cards.map(c => c.children!);
  const end = () => Math.max(...kids.flatMap(row => row.map(k => foot(k.box!))));
  const tail = cards[0].box![3] - end();
  if (!(tail > 0)) return null;
  for (const [i, face] of offers.entries()) {
    if (!face.mount) continue;
    const gain = kids[i].find(k => k.text_key === face.mount!.gains.key);
    const benefit = kids[i].find(k => k.text_key === face.mount!.benefit.key);
    if (!gain || !benefit || !mountRow(file, gain, benefit)) return null;
  }
  const tall = Math.ceil(end() + tail);
  const rise = -Math.min(...kids.flatMap(row => row.map(k => k.box![1])));
  // Balcony verifies that the tag paint starts at -rise; the count
  // plates start at the dial origin. No plate may occupy the inner air.
  const toolTop = Math.min(...tools.map(t => t.box![1]));
  pill[1] = foot(box) + gap;
  const stack = rise + tall + rim + gap + depth;
  const space = (toolTop - foot(pill) - stack) / 2;
  const tag = foot(pill) + space;
  if (!(space >= rim + gap && tag - foot(box) >= room)) return null;
  for (const c of cards) {
    c.box![1] = tag + rise;
    c.box![3] = tall;
  }
  strip.box[1] = tag + rise + tall + rim + gap;
  file.elements = file.elements.filter(e => (f.ui.handFocus || e !== strip) && !borrowed.some(p => p.plate === e));
  file.elements.push(plate);
  return (handRoom(file) ?? 0) >= room ? file : null;
}
