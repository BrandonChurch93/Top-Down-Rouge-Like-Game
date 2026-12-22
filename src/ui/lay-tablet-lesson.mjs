// The first owned tablet lesson only (037:8,15; 038:3–5,7; O2673).
// node src/ui/lay-tablet-lesson.mjs [--fit | --check]
// No changes to the carried lesson, the hand, their manifest or kit.
// The mounted reader, ordinary fallback and guided detail still need the
// carried one-line source. This separate touch form grants no receipt.
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const read = path => JSON.parse(readFileSync(join(here, path), 'utf8'));
const family = 'ipad', scale = 1.5, device = 'touch', moment = 'teach_first_hand';
const key = 'run.teach.first_card', screen = 'teach_captions';
const suffix = '_' + family + '_t' + Math.round(100 * scale) + '.json';
const output = join(here, 'laid', screen, moment + '_' + device + suffix);
const foot = b => b[1] + b[3], edge = b => b[0] + b[2];
const clear = (a, b) => edge(a) <= b[0] || edge(b) <= a[0] || foot(a) <= b[1] || foot(b) <= a[1];
const one = xs => { assert.equal(xs.length, 1); return xs[0]; };
const flat = es => es.flatMap(e => [e, ...flat(e.children ?? [])]);
const cards = file => flat(file.elements).filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card '));
const lessons = file => file.elements.filter(e => !e.hidden && e.part === 'plate.lesson');
const tagTop = row => row.box[1] + Math.min(0, ...row.children.filter(c => !c.hidden && c.box).map(c => c.box[1]));

export function layTabletLesson() {
  const rules = read('../data/ui/rules.json'), styles = read('../data/ui/styles.json').styles;
  const shape = rules.shapes[family], [width, height] = shape.pt, k = shape.px_per_pt, mid = width / 2;
  const prefix = join('layouts', screen, moment);
  const base = read(prefix + '_' + family + '.json'), native = read(prefix + suffix);
  const hand = read('layouts/level_up/hand_standard' + suffix);
  assert.equal(Math.max(...rules.text_scales), scale);
  assert([base, native, hand].every(s => s.shape === family));
  assert(base.screen_id === screen && native.screen_id === screen && hand.screen_id === 'level_up');
  assert(base.text_scale === rules.text_scales[0] && hand.text_scale === scale && native.text_scale === scale);

  // The lowest over-card lesson at the first text size, never the current
  // hand, supplies the required room. The second hand has no input here.
  const start = Math.min(...cards(base).map(tagTop));
  const owed = start - Math.max(...lessons(base).map(p => p.box).filter(b => b[1] < start).map(foot));
  assert(owed > 0 && Number.isFinite(owed));
  const plate = structuredClone(one(lessons(native)));
  const [left, right, line] = plate.children;
  assert(plate.role === 'read' && !plate.pin && !plate.clip && plate.children.length === 3);
  assert(left.part === 'plate.lesson.stud' && right.part === left.part && !left.hidden && !right.hidden);
  assert(line.text_key === key && line.style === 'small_bold' && line.scales && !line.hidden);
  assert(line.text === undefined && !line.vars && !line.depth && !line.clip);
  const frame = read('../../public/assets/ui/kit/register.json').parts[plate.part];
  assert(frame.kind === 'frame' && frame.slice_pt > 0);
  const { heading, tools, picks, rule, floors } = read('lay-hand.inputs.json');
  const growth = rules.text_grow_max[family][rules.text_scales.indexOf(scale) - 1];
  const grown = pt => pt + Math.min(pt * (scale - rules.text_scales[0]), growth);
  const pitch = grown(line.size), pad = line.box[0], air = rules.label_inset_pt * shape.scale;
  assert(line.size >= floors.text_pt && pitch > line.size && pad * 2 + line.box[2] === plate.box[2]);
  const bands = [frame.band_pt ?? frame.floor_inset_pt].flat().filter(Number.isFinite);
  const band = bands.length ? Math.max(...bands) * (plate.slice_pt ?? frame.slice_pt) / frame.slice_pt : 0;
  const inset = Math.ceil(Math.max(frame.slice_pt, band + air));

  // Two lines at natural em. Prefer breaks not stranded after a little
  // word, then minimise the larger advance. A nonbreaking space stays put.
  const ink = read('face-ink.json').weights, style = styles[line.style], tracking = style.tracking_em ?? 0;
  const face = read('face-widths.json').faces[style.font][style.weight][tracking ? 'tracked' : 'plain'];
  function measure(text) {
    let em = 0, count = 0;
    const letters = [...text];
    for (const [i, c] of letters.entries()) {
      assert(Number.isFinite(face.adv[c]));
      em += face.adv[c];
      if (i + 1 < letters.length) em += face.pair[c + letters[i + 1]] ?? 0;
      if (c !== '\u2060') count++;
    }
    return (em + tracking * count) * pitch;
  }
  const sentence = read('../data/text.json').strings[key];
  const words = sentence.split(' ').filter(Boolean), little = new Set(read('../data/views.json').lineBreakRules.little);
  const choices = [];
  for (let i = 1; i < words.length; i++) {
    const rows = [words.slice(0, i).join(' '), words.slice(i).join(' ')];
    const last = words[i - 1].replaceAll('\u2060', '').toLowerCase();
    choices.push({ rows, little: !last.includes('\u00a0') && little.has(last), width: Math.max(...rows.map(measure)) });
  }
  choices.sort((a, b) => Number(a.little) - Number(b.little) || a.width - b.width);
  assert(choices.length);
  const split = choices[0], span = Math.ceil(split.width) + air, w = span + 2 * pad;
  assert(w <= plate.box[2] && pad >= inset && split.rows.join(' ') === sentence && measure(sentence) > span);
  assert(split.rows.every(t => measure(t) <= span));
  const high = pitch * split.rows.length, h = high + 2 * inset;
  right.box[0] += w - plate.box[2];
  for (const stud of [left, right]) stud.box[1] = (h - stud.box[3]) / 2;
  line.box = [pad, inset, span, high];
  line.lines = split.rows.length;
  line.line_height = 1;
  assert(edge(left.box) <= pad && right.box[0] >= w - pad && w - edge(right.box) === left.box[0]);

  // Balance against the ink and count badges. Check the translation needed
  // for the existing pane and rows, but never emit any controls or HUD.
  const xp = one(hand.elements.filter(e => e.part === 'bar.xp.track'));
  const title = one(hand.elements.filter(e => e.text_key === 'run.card.title'));
  const titleY = foot(xp.box) + heading.clear_pt;
  const caps = ink[styles.title.weight].caps * title.size * k;
  const margin = (Math.round(k * (titleY + title.box[3] / 2) + caps / 2) - caps) / k;
  assert(margin >= rules.window_rule.reference_insets[family][1] + rule.inset_plus_pt);
  const tool = tools.rows[family], toolH = tool.tool_pt + tools.count_rise_pt, toolY = height - margin - toolH;
  const pillFoot = titleY + title.box[3] + heading.clear_pt + grown(picks.pill_letters_pt) + 2 * picks.shade_pad_pt[1];
  const group = cards(hand), pane = group.at(-1);
  assert(group.length === 4 && pane.state && group.slice(0, -1).some(r => r.state === pane.state) && group.every(e => !e.pin));
  const rise = Math.max(0, ...group.flatMap(r => r.children.map(c => -(c.box?.[1] ?? 0))));
  const over = (h - pitch * (line.lines - 1) - ink[style.weight].caps * pitch) / 2;
  const gap = (toolY - pillFoot - (h - over) - owed - rise - pane.box[3]) / 2;
  const y = Math.round(pillFoot + gap - over);
  plate.box = [mid - w / 2, y, w, h];
  const by = foot(plate.box) + owed + rise - pane.box[1];
  const moved = group.map(r => [r.box[0], r.box[1] + by, ...r.box.slice(2)]);
  const bottom = Math.max(...moved.map(foot)), top = Math.min(...group.map(tagTop)) + by;
  assert(y >= pillFoot && top - foot(plate.box) >= owed && toolY - bottom >= shape.gap_min);
  assert(Math.abs(y + over - pillFoot - (toolY - bottom)) <= rule.within_pt);
  assert(Math.abs(height - toolY - toolH - margin) <= rule.within_pt);
  const [x0, y0, x1, y1] = shape.design_box;
  const inside = b => x0 <= b[0] && y0 <= b[1] && edge(b) <= x1 && foot(b) <= y1;
  const slots = hand.elements.filter(e => e.part?.startsWith('slot.hud'));
  assert(slots.length && slots.every(e => clear(e.box, plate.box) && foot(e.box) + rule.rows_clear_pt <= top));
  const step = tool.tool_pt + tool.tool_gap_pt;
  const toolsAt = tools.order.map((_, i) => [mid - (tool.tool_pt + (tools.order.length - 1) * step) / 2 + i * step,
    toolY, tool.tool_pt, toolH]);
  const rects = [...moved, ...toolsAt, shape.pause_box];
  assert(inside(plate.box) && rects.every((b, i) => inside(b) && b[2] >= shape.touch_min[0] && b[3] >= shape.touch_min[1]
    && clear(b, plate.box) && rects.slice(i + 1).every(c => clear(b, c))));
  return {
    form: { screen: native.screen, screen_id: screen, shape: family, text_scale: scale,
      device, moment, handNo: 1, op: 1, elements: [plate] },
    proof: { box: plate.box, pitch, inset, owed, by, top, margin, upper: y + over - pillFoot, lower: toolY - bottom },
  };
}

if (fileURLToPath(import.meta.url) === process.argv[1]) {
  const mode = process.argv[2];
  assert(process.argv.length === 2 || (process.argv.length === 3 && ['--check', '--fit'].includes(mode)));
  const { form, proof } = layTabletLesson();
  const bytes = JSON.stringify(form, null, 1) + '\n';
  if (mode === '--check') {
    assert.equal(readFileSync(output, 'utf8'), bytes, 'Tablet touch lesson differs from its sources');
  } else if (!mode && (!existsSync(output) || readFileSync(output, 'utf8') !== bytes)) {
    mkdirSync(dirname(output), { recursive: true });
    writeFileSync(output, bytes);
  }
  console.log(JSON.stringify(proof));
}
