// Physical phoneSideways, reference insets, first two touch deals only.
// 037:8,15; 038:2–5; 057:2–5,8. No hand, control, receipt or override of
// carried files. node src/ui/lay-transept-forms.mjs [--fit | --check]
import assert from 'node:assert/strict';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const self = fileURLToPath(import.meta.url), here = dirname(self);
const readJSON = path => JSON.parse(readFileSync(join(here, path), 'utf8'));
const family = 'sideways_phone', screen = 'teach_captions', device = 'touch';
const moments = ['teach_first_hand', 'teach_second_hand'];
const first = 'run.teach.first_card', tools = 'run.teach.first_card_tools';
const up = x => Math.ceil(2 * x) / 2, down = x => -up(-x);
const foot = b => b[1] + b[3], right = b => b[0] + b[2];
const plates = file => file.elements.filter(e => e.part === 'plate.lesson');
const one = xs => { assert.equal(xs.length, 1); return xs[0]; };

// Require the clearance of this moment at the smallest text size, not
// that of its larger carrier. Count the protruding tags, not just frames.
function referenceGap(file) {
  function crown(e) {
    const children = (e.children ?? []).filter(c => c.box && !c.hidden);
    return e.box[1] + Math.min(0, ...children.map(crown));
  }
  const rows = file.elements.filter(e => !e.hidden && e.role === 'row' && e.name.startsWith('card '));
  const top = Math.min(...rows.map(crown));
  const base = one(plates(file).filter(e => !e.hidden && e.box[1] < top));
  assert(Number.isFinite(top) && top > foot(base.box));
  return top - foot(base.box);
}

// Static face tables only. A hanging space contributes a pair, not an
// advance. No fallback glyph or tracking substitution is acceptable.
function ruler(faces, style, size) {
  const track = style.tracking_em ?? 0;
  const table = faces[style.font][style.weight][track ? 'tracked' : 'plain'];
  return (value, hangs = false) => {
    assert(value && !/[\r\n]/.test(value));
    const chars = [...value];
    let em = 0;
    for (const [i, c] of chars.entries()) {
      assert(Number.isFinite(table.adv[c]), 'unmeasured letter: ' + c);
      em += table.adv[c];
      const next = chars[i + 1] ?? (hangs ? ' ' : '');
      if (next) em += table.pair[c + next] ?? 0;
      if (c !== '\u2060') em += track;
    }
    return em * size;
  };
}

// The large second deal has one direct child, not two. Find the least
// room for two complete rows; prove the natural fold at that width too.
// Preserve the carrier's sentence preference, never bake a break into text.
function folded(text, measure, air) {
  const cuts = [...text.matchAll(/ /g)].map(({ index }) => {
    const a = text.slice(0, index), b = text.slice(index + 1);
    return { a, b, left: Math.max(measure(a), measure(a, true)), right: measure(b) };
  });
  const width = up(Math.min(...cuts.map(c => Math.max(c.left, c.right)))) + 2 * air;
  const fit = cuts.filter(c => c.left <= width);
  const natural = fit.at(-1);
  assert(natural && natural.right <= width && width < measure(text));
  assert.equal(fit.filter(c => c.right <= width).length, 1, 'ambiguous two-row fold');
  return { width, rows: [natural.a, natural.b] };
}

export function layTranseptForms(read = readJSON) {
  const rules = read('../data/ui/rules.json'), { styles, focus_ring: ring } = read('../data/ui/styles.json');
  const { strings } = read('../data/text.json'), { weights } = read('face-ink.json'), { faces } = read('face-widths.json');
  const { families, picks, tools: buttons, rule, lesson, floors, heading } = read('lay-hand.inputs.json');
  const shape = rules.shapes[family], plan = families[family], k = shape.px_per_pt;
  const [W, H] = shape.pt, [left, ceiling, far, floor] = shape.design_box;
  const insets = rules.window_rule.reference_insets[family], own = rules.window_rule.own_margin[family];
  const [normal, middle, large] = rules.text_scales;
  assert.deepEqual(rules.text_scales, [1, 1.25, 1.5]);
  assert.deepEqual(shape.pt, plan.window_pt);
  assert.deepEqual([ceiling, H - floor, left, W - far], own.map((n, i) => Math.max(n, insets[i])));
  const air = rule.rows_clear_pt, inset = rules.label_inset_pt * shape.scale;
  const guard = ring.offset + ring.gold_w + ring.dark_w + air;
  const margin = Math.max(own[1], insets[1] + rule.inset_plus_pt);
  const count = floor - plan.tool_pt - buttons.count_rise_pt;
  const titleInk = plan.letters_pt * weights[styles.title.weight].caps;
  const titleW = up(ruler(faces, styles.title, plan.letters_pt)(strings['run.card.title'])) + 2 * picks.plate_pad_pt[0];
  const topInk = (Math.round(k * (margin + titleInk)) - k * titleInk) / k;
  assert(shape.touch && k > 0 && shape.scale === 1);
  assert.equal(H - floor, margin);
  assert(Math.abs(topInk - margin) <= rule.within_pt && titleW <= heading.plate_max_pt);
  const suffix = scale => '_' + family + (scale === normal ? '' : '_t' + Math.round(scale * 100)) + '.json';
  const source = (id, name, scale) => {
    const file = read('layouts/' + id + '/' + name + suffix(scale));
    assert(file.shape === family && file.text_scale === scale && file.screen_id === (id === 'hud' ? 'UI56' : screen));
    return file;
  };
  const results = [];
  for (const [at, scale] of rules.text_scales.entries()) {
    const hud = source('hud', 'hud_wave', scale).elements.filter(e => e.pin && !e.hidden);
    const slots = hud.filter(e => e.part === 'slot.hud');
    assert(slots.length && slots.every(e => e.pin === 'top_left'));
    const gearX = Math.max(...slots.map(e => right(e.box))), gearY = Math.max(...slots.map(e => foot(e.box)));
    const xp = one(hud.filter(e => e.part === 'bar.xp.track'));
    const health = one(hud.filter(e => e.name === 'health bar'));
    const gold = one(hud.filter(e => e.name === 'gold plate'));
    assert((W - titleW) / 2 >= right(health.box) + heading.clear_pt);
    assert((W + titleW) / 2 <= gold.box[0] - heading.clear_pt);
    const trim = Math.min(picks.plate_pad_pt[1], margin - foot(xp.box) - air);
    assert(trim >= 0);
    const headEnd = margin + titleInk + trim;
    const [start, end] = plan.pill_pt;
    const pillY = scale === large ? up(headEnd + 2 * air) : margin + start - plan.margin_pt;
    const pillH = (end - start) * scale;
    const sizeOf = e => e.size + Math.min(e.size * (scale - normal), at ? rules.text_grow_max[family][at - 1] : 0);
    for (const [index, moment] of moments.entries()) {
      const handNo = index + 1, paired = scale === middle, foldedDeal = scale === large && index === 1;
      const keys = paired ? (index ? [] : [first, tools]) : [index ? tools : first];
      const held = source(screen, moment, scale);
      const gap = referenceGap(source(screen, moment, normal));
      assert.equal(gap, lesson.clear_pt, 'base tag clearance changed');
      const elements = structuredClone(plates(held));
      assert.equal(elements.length, Number(keys.length > 0));
      const form = { screen: held.screen, screen_id: screen, shape: family, text_scale: scale,
        device, moment, handNo, op: 1, keys, elements };
      let pillFoot = pillY + pillH, tag, upper;
      const proof = { moment, scale, margin, topInk, count, gearX, gearY, referenceGap: gap };
      if (!keys.length) {
        // 125 H2: the ordinary hint is not a lesson. Budget its lane
        // even when a hold borrows the shade; publish no caption here.
        assert(paired && handNo === 2 && !elements.length);
        const size = (plan.hint_pt[1] - plan.hint_pt[0]) * scale;
        const style = styles.small_bold, ink = weights[style.weight];
        const text = strings['run.card.hint_read_all'];
        const span = ruler(faces, style, size)(text);
        const [padX, padY] = picks.shade_pad_pt.map(n => n * scale);
        assert(size >= floors.text_pt * scale && span > 0 && padX >= 0 && padY >= 0);
        const w = up(span) + 2 * padX, h = size + 2 * padY;
        const x = Math.max((W - w) / 2, gearX + air);
        const px = size * k, cap = ink.caps * px, stem = Math.ceil(ink.ascent * px - 1e-6) + 1;
        pillFoot = Math.ceil(pillFoot * k) / k;
        const level = strings['run.hud.level'].replace('{run_level}', String(handNo + 1));
        const label = ruler(faces, styles.number, picks.pill_letters_pt * scale)(level);
        const pillWidth = up(label) + 2 * picks.pill_pad_pt * scale;
        assert((W - pillWidth) / 2 >= gearX + air && (W + pillWidth) / 2 <= far);
        assert(margin + (plan.letters_pt + titleInk) / 2 < pillFoot - pillH);
        const mid = pillFoot + guard + (stem - cap / 2) / k;
        const y = mid - h / 2, shade = [x, y, w, h];
        const line = [x, mid - size / 2, w, size];
        const base = Math.round(line[1] * k + px / 2 + cap / 2);
        // Reserve the deepest face tail as well as the actual letters.
        const tail = Math.ceil(px * Math.max(...Object.values(ink.tails)));
        const hang = Math.max(0, ...[...text].map(c => ink.tails[c] ?? ink.hangs[c] ?? 0));
        assert(tail > 0 && base + Math.round(px * hang) <= foot(shade) * k);
        assert(cap > 0 && stem > 0 && x >= left && right(shade) <= far);
        assert(y > pillFoot && y >= foot(shape.pause_box) + air && foot(shade) <= floor);
        assert(base - stem >= y * k && base + tail <= foot(shade) * k);
        upper = (base - stem) / k - pillFoot;
        tag = up(Math.max(gearY + air, foot(shade) + air));
        assert(tag >= foot(shade) + air);
        proof.hint = { shade, line, size, stem, basePx: base, tailPx: tail };
      } else {
        const plate = one(elements), [west, east, ...lines] = plate.children;
        assert(plate.role === 'read' && !plate.pin && !plate.clip && !plate.hidden);
        assert(west.part === 'plate.lesson.stud' && east.part === west.part && !west.hidden && !east.hidden);
        assert.equal(west.box[0], plate.box[2] - right(east.box));
        assert.deepEqual(lines.map(e => e.text_key), keys);
        const size = sizeOf(lines[0]), style = styles.small_bold, ink = weights[style.weight];
        assert(size >= floors.text_pt * scale && lines.every(e => e.style === 'small_bold' && e.scales &&
          sizeOf(e) === size && !e.hidden && !e.vars && !e.depth && !e.pin && !e.clip && e.text === undefined));
        const measure = ruler(faces, style, size), words = keys.map(key => strings[key]);
        const { width, rows } = foldedDeal ? folded(words[0], measure, air) :
          { width: up(Math.max(...words.map(t => measure(t)))) + 2 * air, rows: words };
        assert.equal(rows.join(' '), words.join(' '));
        const rim = scale === large ? right(west.box) + air : lines[0].box[0];
        assert(rim >= right(west.box) + air);
        const w = width + 2 * rim, x = Math.max(gearX + guard, (W - w) / 2);
        const pitch = foldedDeal ? size : up(size * picks.line_height);
        const pad = scale === normal ? (plate.box[3] - pitch) / 2 : foldedDeal ? picks.shade_pad_pt[1] : air;
        const h = pitch * rows.length + 2 * pad;
        assert(pad >= air && x >= left && x + w <= far);

        // First free half point. Single lines snap in pixels; a two-row
        // block centres from capital to last baseline, then snaps in points.
        const cap = ink.caps * size * k, stem = Math.ceil(ink.ascent * size * k - 1e-6) + 1;
        const center = pad + (pitch + cap / k) / 2;
        const headRead = headEnd + air + 2 * inset + floors.text_pt * scale + air;
        const firstInk = pillFoot + guard;
        const minimum = foldedDeal ? headRead + air : firstInk + stem / k - center;
        const y = up(Math.max(pillFoot + air, minimum));
        const bases = rows.map((_, i) => foldedDeal
          ? Math.round(y + pad + (pitch + (Math.round(cap) + 1) / k) / 2) + i * pitch
          : Math.round(k * (y + center + i * pitch)) / k);
        upper = bases[0] - stem / k - pillFoot;
        const tails = rows.map((row, i) => bases[i] + size * Math.max(...[...row].map(c => ink.tails[c] ?? ink.hangs[c] ?? 0)));
        assert(rows.every((row, i) => measure(row) <= width && tails[i] <
          (i + 1 === rows.length ? y + h : bases[i + 1] - stem / k)));
        assert(y >= foot(shape.pause_box) + air && y + h <= floor);
        plate.box = [x, y, w, h];
        east.box[0] = w - west.box[0] - east.box[2];
        for (const stud of [west, east]) stud.box[1] = (h - stud.box[3]) / 2;
        assert(east.box[0] >= w - rim + air);
        for (const [i, line] of lines.entries()) {
          line.box = [rim, pad + i * pitch, width, foldedDeal ? rows.length * pitch : pitch];
          if (foldedDeal) {
            assert(line.lines === rows.length && line.break === 'sentence');
            line.line_height = 1;
          } else {
            assert(!line.break && (line.lines ?? 1) === 1);
            // The large carrier establishes leading before line count.
            if (scale === large) line.line_height = picks.line_height;
            Object.assign(line, { size, scales: false, lines: 1, line_height: picks.line_height, align: 'center' });
          }
        }
        tag = Math.max(foot(plate.box) + gap, gearY + air);
        const room = tag - foot(plate.box);
        assert(room >= gap);
        Object.assign(proof, { box: plate.box, size, pitch, stem, bases, tails, room });
      }
      // Budget the surrounding vertical lane; this writer makes no cards.
      const rise = picks.tag_rise_pt * scale;
      const cardTop = tag + (paired ? up(rise) : rise);
      const pocket = 2 * (inset + up(floors.text_pt * scale * picks.line_height));
      const available = count - upper - cardTop;
      const height = scale !== large ? down(available) : foldedDeal ? available :
        Math.min(available, floor - guard - pocket - cardTop);
      const lower = count - (cardTop + height);
      assert(tag >= gearY + air && upper >= guard && Math.abs(upper - lower) <= rule.within_pt);
      assert(height >= floors.finger_pt);
      // On the spent deal there is no lesson band; balance, not the
      // sketch height, fixes the larger frame (038:3).
      if (keys.length) assert(height <= plan.card_pt[1]);
      Object.assign(proof, { pillFoot, upper, tag, cardTop, height, lower });
      results.push({ name: moment + '_' + device + suffix(scale), form, proof });
    }
  }
  return results;
}

if (process.argv[1] === self) {
  const mode = process.argv[2];
  assert(process.argv.length === 2 || (process.argv.length === 3 && ['--fit', '--check'].includes(mode)));
  const results = layTranseptForms();
  for (const { name, form, proof } of results) {
    const path = join(here, 'laid', screen, name), bytes = JSON.stringify(form, null, 1) + '\n';
    if (mode === '--check') assert(readFileSync(path).equals(Buffer.from(bytes)), 'stale form: ' + name);
    if (!mode && (!existsSync(path) || !readFileSync(path).equals(Buffer.from(bytes)))) {
      mkdirSync(dirname(path), { recursive: true });
      writeFileSync(path, bytes);
    }
    console.log(JSON.stringify(proof));
  }
}
