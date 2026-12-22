// 037:15 / 038:3 / 057. Write only on the caller's private typed clone.
// No new text, inferred key, treatment, size, or lesson owner. In particular
// the second line of the joint plate is still a separate direct child.
import styles from '../data/ui/styles.json';
import plan from './lay-hand.inputs.json';
import type { LayoutElement as E, LayoutFile } from './layouts';
import { lineMeasure, saidBy } from './own-words';
import { capsOf, inkRow, stemRows } from './strip-words';
import { sizeAt } from './text-size';
import { applyPublication } from './transept-publication';
import { referenceGrid } from './transept-reference';
import type { WindowLayout } from './window-rule';

const half = (n: number) => Math.ceil(n * 2) / 2;
const { picks, rule } = plan, focus = styles.focus_ring;
const clear = rule.rows_clear_pt, guard = focus.offset + focus.dark_w + focus.gold_w + clear;

export function touchLesson(file: LayoutFile, lay: WindowLayout, plate: E, lines: E[],
    pill: E, gearEnd: number, gearFoot: number, gap: number) {
  const k = lay.pxPerUnit, W = lay.widthPx / k, far = (lay.safe.x + lay.safe.width) / k;
  const studs = plate.children!.filter(e => e.part === 'plate.lesson.stud');
  const measure = lineMeasure('small_bold'), weight = styles.styles.small_bold.weight;
  const z = sizeAt(lines[0], file), caps = capsOf(z * k, weight), stems = stemRows(z * k, weight);
  if (!referenceGrid(lay) || !caps || !stems || !measure || gap < plan.lesson.clear_pt
      || plate.part !== 'plate.lesson' || studs.length !== 2 || !lines.length
      || lines.some(l => l.style !== 'small_bold' || !l.text_key || l.text || !saidBy(l)
        || sizeAt(l, file) !== z || !plate.children!.includes(l))) throw Error('unexpected lesson form');
  const inset = lines[0].box![0], stud = studs[0].box!;
  const width = Math.max(...lines.map(l => half(measure(saidBy(l), z)))) + 2 * (inset + clear);
  const left = Math.max(gearEnd + guard, (W - width) / 2);
  if (left + width > far || stud[0] + stud[2] + clear > inset) throw Error('lesson span');
  const pitch = half(z * picks.line_height);
  const height = lines.length === 1 ? plate.box![3] : lines.length * pitch + 2 * clear;
  const offset = (height - lines.length * pitch) / 2;
  const floor = pill.box![1] + pill.box![3];
  // Match the snapped top row of the first sentence, not its line box
  // or the unsnapped cap. Keep the complete focus envelope at the foot.
  const y = half(floor + Math.max(clear, guard - offset - (pitch + caps / k) / 2 + stems / k));
  const room = { x: 0, y: (y + offset) * k, width: width * k, height: pitch * k };
  const upper = (inkRow(room, caps, 0, 1) - stems) / k - floor;
  if (offset < clear || upper < guard) throw Error('lesson envelope');
  plate.box = [left, y, width, height];
  for (const [i, s] of studs.entries()) {
    const b = s.box!;
    b[0] = i ? width - stud[0] - b[2] : stud[0];
    b[1] = (height - b[3]) / 2;
  }
  for (const [i, line] of lines.entries()) {
    line.box = [inset, offset + i * pitch, width - 2 * inset, pitch];
    line.size = z;
    line.scales = false;
    line.lines = 1;
    line.line_height = picks.line_height;
    line.align = 'center';
  }
  applyPublication(file, lay, plate, lines);
  return { upper, tag: Math.max(y + height + gap, gearFoot + clear), rail: y + height };
}
