// Two forms of the solid's bracket side by side at several angles, for the lead's choice (his mail of
// Dec 3, 2026, 12:10 PM MT: "Paint both, yours and this, level and at three angles between ... say which
// reads as a bracket at every angle"). No form is chosen here and the painter is not changed by this tool.
//
//   MARKS_BOX=<long>x<thick> MARKS_PX=<px a L> MARKS_ANGLES=<degrees,...> MARKS_GAP=<line widths> \
//   MARKS_DASH=<line widths> MARKS_OUT=/tmp/forms npx vitest run -c src/world/marks/dev/bracket-forms.config.ts
//   python3 src/world/marks/dev/bracket-sheet.py /tmp/forms <out.png> <name>=<floor picture> ...
//
// Row A, "joined": the painter's own bracket (paint.ts, brokenMark, the look `solid` of the row `warning`),
//   laid by the painter itself: a square bracket at each end, back and arms one piece.
// Row B, "parted" (the lead's): the back across each end and a dash along each long side, parted from the
//   back by a gap, so that no piece has a corner. It is no case of the painter yet: this tool builds it from
//   the painter's own line, whose width, graphite edge and two colours it reads from the parts the painter
//   laid for row A, so the two rows differ in their form alone. The gap and the dash's length are given in
//   line widths on the command line: they are the two things of this form nobody has picked.
// MARKS_BOX is the footprint in L as its card words it (the Sand Ridges: game-plan/ENEMIES-behaviours.md
// l.562); no number of the game is typed here. The cells stand in a grid, a column an angle, a row a form.
import { it } from 'vitest';
import { item, recorder, type Part } from '../../../../tests/world/marks/raster';
import { SOLID_LOOK, warning } from '../paint';
import { writeAdds } from './lay-parts';

it('lays the two forms of the bracket at every angle and writes what they add to a floor', () => {
  const env = process.env;
  const box = /^([0-9.]+)x([0-9.]+)$/.exec(env.MARKS_BOX ?? '');
  if (!box) throw new Error('MARKS_BOX=<long>x<thick>, in L, as the card words the footprint');
  const angles = (env.MARKS_ANGLES ?? '').split(',').filter((s) => s !== '').map(Number);
  if (angles.length === 0 || angles.some((a) => !Number.isFinite(a))) throw new Error('MARKS_ANGLES=<degrees,...>');
  const gapIn = Number(env.MARKS_GAP);
  const dashIn = Number(env.MARKS_DASH);
  if (!(gapIn > 0) || !(dashIn > 0)) throw new Error('MARKS_GAP and MARKS_DASH, in widths of the line');
  const long = Number(box[1]);
  const thick = Number(box[2]);
  const px = Number(env.MARKS_PX ?? '80');
  const out = env.MARKS_OUT ?? '/tmp/forms';
  const r = thick / 2;
  const half = long / 2;
  const reach = half - r;
  const cell = Math.hypot(long, thick) * 1.15;
  const w = Math.ceil(cell * angles.length * px);
  const h = Math.ceil(cell * 2 * px);
  const { sink, parts } = recorder(1 / px);
  const joined = (x: number, y: number, a: number): void => {
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    warning(item('warning', { look: SOLID_LOOK, form: 'tell', shape: 'capsule', x: x - ux * reach, y: y - uy * reach, x2: x + ux * reach, y2: y + uy * reach, size: r }), sink);
  };
  // The painter's line, read from a level bracket it laid: its first part is the dark of a back (as wide as
  // the line, across the whole end), and the first part of another colour is that back's inner.
  const probe = recorder(1 / px);
  warning(item('warning', { look: SOLID_LOOK, form: 'tell', shape: 'capsule', x: -reach, y: 0, x2: reach, y2: 0, size: r }), probe.sink);
  const dark = probe.parts[0];
  const pale = probe.parts.find((p) => p.colour !== dark?.colour);
  if (!dark || !pale) throw new Error('the painter laid no bracket to read the line from');
  const wide = dark.sx;
  const edge = (dark.sx - pale.sx) / 2;
  const gap = gapIn * wide;
  const dash = dashIn * wide;
  if (wide + gap + dash > half) throw new Error(`the back, the gap and the dash (${(wide + gap + dash).toFixed(3)} L) are longer than half the box (${half.toFixed(3)} L)`);
  const parted = (x: number, y: number, a: number): void => {
    const ux = Math.cos(a);
    const uy = Math.sin(a);
    // Every piece whole: its dark, then its inner one edge short of every side.
    const piece = (cx: number, cy: number, lx: number, ly: number): void => {
      for (const [from, short] of [[dark, 0], [pale, edge]] as const) {
        const part: Part = { ...from, x: x + ux * cx - uy * cy, y: y + uy * cx + ux * cy, sx: lx - short * 2, sy: ly - short * 2, rot: a };
        if (part.sx > 0 && part.sy > 0) parts.push(part);
      }
    };
    for (const sx of [-1, 1]) {
      piece(sx * (half - wide / 2), 0, wide, thick);
      for (const sy of [-1, 1]) piece(sx * (half - wide - gap - dash / 2), sy * (r - wide / 2), dash, wide);
    }
  };
  angles.forEach((deg, i) => {
    const a = (deg * Math.PI) / 180;
    joined(cell * (i + 0.5), cell * 0.5, a);
    parted(cell * (i + 0.5), cell * 1.5, a);
  });
  writeAdds(parts, w, h, px, out, {
    attack: `the solid's bracket in two forms, box ${env.MARKS_BOX}`, t: 0, look: 'steady', lengthL: long, radiusL: r,
    angles, cellPx: cell * px, rows: ['A joined: the painter\'s (MARKS 14)', `B parted: back, gap ${gapIn} and dash ${dashIn} line widths`],
    lineL: wide, edgeL: edge, gapL: gap, dashL: dash, bareMiddleL: (half - wide - gap - dash) * 2,
  });
});
