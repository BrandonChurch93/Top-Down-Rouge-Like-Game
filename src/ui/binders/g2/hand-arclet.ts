// 037, 038, 057. Allocation trial for the two simultaneous first lessons
// and the following earned standard hand after both have closed.
// Detached. Never selects, presses, loads or submits. Without ownership
// there is only a measurement. Null declines the whole projection; do not
// redirect a waiting finger to a different page or start again mid-press.
import type { Core } from '../../../app/core';
import type { HandFrame } from '../../../app/hand-submit';
import { prepareArcletReturn } from '../../../app/hand-submit';
import type { Tap, TapWatch } from '../../../app/inputs/tap';
import styles from '../../../data/ui/styles.json';
import { iconWidth } from '../../beside';
import { healthVars } from '../../bind';
import { compose, controlId, iconPart, type Composed, type ComposeOptions } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import { COMMITTED, frameIn } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLaid } from '../../laid';
import type { LayoutElement as E, LayoutFile } from '../../layouts';
import { type lineMeasure, saidBy, wordWidth } from '../../own-words';
import { referenceLayout } from '../../status-row-bar';
import { ascentOf, capsOf, hangOf, inkRow, lineBase } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { designBox, type Rect } from '../../window-rule';
import { hasWords, nameOf, words } from '../../words';
import { CARD_TOOLS, FIRST_CARD } from '../teach_captions';
import { firstHandLesson } from '../first-hand-lesson';
import { planHandDial } from './hand-dial';
import { bindGeneratedFace } from './hand-face';
import { bindGeneratedHud } from './hand-hud';
import { bindGeneratedLesson } from './hand-lesson';
import type { HandToolInput } from './hand-quote';
import { bindGeneratedTitle } from './hand-title';

type Face = ReturnType<typeof bindGeneratedFace>[number];
type Label = NonNullable<Face['facts']['partner']>;
type Placed = E & { box: number[] };
const { picks: p, families: { sideways_phone: phone }, rule, floors } = inputs;
const pad = p.card_pad_pt, gap = p.partner_gap_pt, clear = rule.rows_clear_pt;
const family = 'sideways_phone', safe = designBox(family);
const end = (b: number[]) => b[0] + b[2], foot = (b: number[]) => b[1] + b[3];
const round = (v: number) => Math.round(v * 10) / 10;
const up = (v: number) => Math.ceil(v * 10 - 1e-6) / 10;
const put = (e: E, ...box: number[]): Placed => ({ ...e, box });
const text = (name: string, l: Label, style = 'ink_text'): E => ({
  name, text_key: l.key, vars: l.vars, style, size: floors.text_pt, scales: true, line_height: 1,
});
const signature = (page: Composed) => JSON.stringify(page.controls.map(b =>
  [b.name, b.id, b.enabled, b.unseen, b.drawn, b.hit]));
function pristine(list: E[]): boolean {
  return Array.isArray(list) && list.every(e => e && typeof e.name === 'string' &&
    e.depth === undefined && e.at_depth === undefined && !('interrupted' in e) &&
    (!e.children || pristine(e.children)));
}

// Balance at actual spaces only. Keep all nonbreaking groups and every
// punctuation mark. Each resulting line owns a whole independent text box.
function lines(e: E, file: LayoutFile, room: number, third = false): E[] {
  const value = saidBy(e);
  if (!value || (e.text_key && !hasWords(e.text_key))) return [];
  const width = (s: string) => wordWidth(e, file, s) ?? Infinity;
  if (width(value) <= room) return [e];
  let best = Infinity, at = -1;
  for (let i = 1; i < value.length - 1; i++) if (value[i] === ' ') {
    const w = Math.max(width(value.slice(0, i)), width(value.slice(i + 1)));
    if (w < best) { best = w; at = i; }
  }
  let parts = [value.slice(0, at), value.slice(at + 1)];
  if (best > room && third) {
    for (let i = 1; i < value.length - 1; i++) if (value[i] === ' ') {
      for (let j = i + 2; j < value.length - 1; j++) if (value[j] === ' ') {
        const row = [value.slice(0, i), value.slice(i + 1, j), value.slice(j + 1)];
        const need = Math.max(...row.map(width));
        if (need < best) { best = need; parts = row; }
      }
    }
  }
  if (best > room) return [];
  return parts.map((part, i) => ({
    name: e.name + ' ' + i, text: part, size: e.size, scales: e.scales, style: e.style,
  }));
}

// Put the kind, EVO, name and pips beside the untouched well. The grade
// shares the rank row. No tag, slot, rank or fact comes from the sample.
function seat(f: Face, file: LayoutFile, x: number, y: number, w: number, h: number, next: boolean) {
  const { row, facts, tags, art, kind, evo, partners, title, pips, effect, mount } = f;
  const well = row.children!.find(e => e.part === 'well.art')!;
  const tag = row.children!.find(e => e.name.startsWith('badge '))!.box!;
  const frame = frameIn(COMMITTED, row.part!, row.slice_pt);
  if (!frame || frame.band + clear > pad || !facts.card.isNew || facts.card.held || facts.loan ||
      !facts.partner || !facts.rankWord || !tags.some(e => saidBy(e) === words(facts.rankWord!.key, facts.rankWord!.vars)) ||
      !evo || partners.length !== 1 || !art.picture || !partners[0].picture || !pips[facts.card.rank - 1]) return null;
  const room = w - 2 * pad, side = well.box![2], rim = art.box![0] - well.box![0];
  const top = up(Math.max(foot(tag), frame.band) + clear), right = pad + side + gap, bank = room - side - gap;
  const wide = (e: E) => up(wordWidth(e, file) ?? Infinity);
  const widths = tags.map(e => up(wide(e) + 2 * p.tag_pad_pt * file.text_scale +
    (e.icon ? iconWidth(COMMITTED, { part: iconPart(e.icon), pt: 1 }, e.icon_h!) + e.gap! : 0)));
  const span = widths.reduce((a, b) => a + b, 0) + (tags.length - 1) * p.tag_gap_pt;
  const badge = wide(evo), label = bank - badge - 2 * gap - p.partner_pt;
  const pitch = p.pip_pt + p.pip_gap_pt, track = pips.length * pitch - p.pip_gap_pt;
  const grade = facts.element && text('element', facts.element);
  const run = track + (grade ? gap + wide(grade) : 0);
  if (span > room || side < inputs.well.min_pt || rim <= 0 || art.box![2] + 2 * rim > side ||
      wide(kind) > label || wide(title) > bank || run > bank || sizeAt(evo, file) > p.partner_pt) return null;
  let tx = (w - span) / 2;
  const children = tags.map((e, i) => {
    const placed = put(e, tx, tag[1], widths[i], tag[3]);
    tx += widths[i] + p.tag_gap_pt;
    return placed;
  });
  const ny = top + p.partner_pt + gap, nameH = sizeAt(title, file), py = ny + nameH + gap;
  const px = right + (bank - run) / 2;
  children.push(put(kind, right, top, label, p.partner_pt),
    put({ ...well, name: facts.card.item + ' well' }, pad, top, side, side),
    put(art, pad + rim, top + rim, art.box![2], art.box![3]),
    put(evo, right + label + gap, top, badge, p.partner_pt),
    put(partners[0], w - pad - p.partner_pt, top, p.partner_pt, p.partner_pt),
    put(title, right, ny, bank, nameH),
    ...pips.map((e, i) => put(e, px + pitch * i, py, p.pip_pt, p.pip_pt)));
  if (grade) children.push(put(grade, px + track + gap, py, wide(grade), sizeAt(grade, file)));
  let pen = Math.max(top + side, py + Math.max(p.pip_pt, grade ? sizeAt(grade, file) : 0)) + gap;
  for (const e of mount ? [effect, mount.gains] : [effect]) {
    // A weapon without a gain may spend its vacant third line on its
    // effect; the bottom padding and painted-word checks still apply.
    const third = next && !mount && facts.card.kind === 'weapon';
    const rows = lines(e, file, room, third);
    if (!rows.length || rows.length > (e === effect ? phone.line_lines + Number(third) : 1)) return null;
    if (e !== effect) pen += p.tag_pad_pt;
    const height = up(sizeAt(e, file) * p.line_height);
    for (const line of rows) {
      children.push(put({ ...line, align: 'center', lines: 1, line_height: 1 }, pad, pen, room, height));
      pen += height;
    }
  }
  if (pen + pad > h) return null;
  return { ...row, name: 'card ' + facts.card.item, box: [x, y, w, h], children };
}

// These are two noninteractive bays OUTSIDE the tools' focus stroke.
// The middle weapon can use both. The outside owners only use the far
// side, so neither an edge press nor a count badge can hide a reading.
function panels(file: LayoutFile, faces: Face[], owners: Placed[], left: number, right: number,
  top: number, focus: number, upper: number[] | null) {
  const bottom = safe.y + safe.height, width = Math.min(left - safe.x, safe.x + safe.width - right);
  const room = width - 2 * p.tag_pad_pt, height = bottom - top, inset = p.shade_pad_pt[1];
  const result = new Map<string, Placed[]>();
  const note = (e: E, accent = false): E => ({
    name: 'read ' + e.name, text: saidBy(e), style: accent ? 'small_gold' : 'small',
    size: floors.text_pt, scales: true, line_height: 1, align: 'center',
  });
  const parts = (e: E) => lines(e, file, room);
  const rows = (e: E) => parts(e).map(line => [line]);
  function bay(owner: Placed, after: boolean, bands: E[][]) {
    const x = after ? right : safe.x, finger = floors.finger_pt / 2;
    if (!bands.length || bands.some(b => !b.length) ||
        (after ? x - end(owner.box) : owner.box[0] - x - width) < finger ||
        owners.some(o => !(foot(o.box) + focus + clear <= top || end(o.box) + focus + clear <= x ||
          o.box[0] >= x + width + focus + clear))) return false;
    return fill(owner, after ? ' right' : ' left', [x, top, width, height], bands);
  }
  function fill(owner: Placed, side: string, box: number[], bands: E[][]) {
    const width = box[2], room = width - 2 * p.tag_pad_pt;
    const pitch = (box[3] - 2 * inset) / bands.length;
    const children: Placed[] = [];
    for (const [i, band] of bands.entries()) {
      const ws = band.map(e => up(wordWidth(e, file) ?? Infinity));
      const span = ws.reduce((a, b) => a + b, 0) + (band.length - 1) * gap;
      if (!(span > 0 && span <= room)) return false;
      let start = (width - span) / 2;
      for (const [j, e] of band.entries()) {
        const size = sizeAt(e, file);
        if (!saidBy(e) || pitch < size * p.line_height) return false;
        children.push(put(e, start, inset + (i + .5) * pitch - size / 2, ws[j], size));
        start += ws[j] + gap;
      }
    }
    const panel = { name: 'read ' + owner.name + side, role: 'read',
      pin: 'centre' as const, fill: styles.icon_colors.dark, box, children };
    result.set(owner.name, [...(result.get(owner.name) ?? []), panel]);
    return true;
  }
  for (const [i, f] of faces.entries()) {
    const owner = owners[i], title = note(f.title, true), m = f.mount;
    const evo = note(text('evolution', f.facts.partner!), true);
    if (!parts(evo).length) return null;
    if (upper) {
      // The one upper bay is beside the hint, under the HUD and clear
      // of a finger on the right card. Its benefit reads on the far side.
      if (f.facts.card.kind !== 'weapon' || f.facts.body.length !== 1) return null;
      if (m) {
        const benefit = lines(note(m.benefit), file, room, true);
        if (i !== faces.length - 1 || !saidBy(m.gains).includes(saidBy(m.name)) ||
            !fill(owner, ' above', upper, [[title, note(m.stageWord)], [evo]]) ||
            !bay(owner, false, benefit.map(e => [e]))) return null;
      } else if (!bay(owner, i === 0, [[title], ...rows(evo)])) return null;
    } else if (m) {
      const benefit = rows(note(m.benefit)), stage = note(m.stageWord);
      if (f.facts.body.length !== 1 || !benefit.length || !saidBy(m.gains).includes(saidBy(m.name))) return null;
      const main = [[title, stage], ...benefit];
      if (i === 0) {
        if (!bay(owner, true, [...main, ...rows(evo)])) return null;
      } else if (i !== 1 || !bay(owner, false, main) || !bay(owner, true, rows(evo))) return null;
    } else {
      const extra = f.facts.body.slice(1).map(l => note(text('stat', l)));
      if (i !== faces.length - 1 || extra.length !== 2 || !bay(owner, false, [[extra[0]], [extra[1]], [title, evo]])) return null;
    }
  }
  for (const [i, tool] of inputs.tools.order.entries()) {
    const owner = owners[faces.length + i];
    const name = 'menu.remap.' + tool, key = 'run.card.help_' + tool;
    if (!hasWords(name) || !hasWords(key)) return null;
    const help = rows(note({ name: key, text_key: key }));
    if (!help.length || !bay(owner, i < inputs.tools.order.length / 2,
      [[note({ name, text_key: name }, true)], ...help])) return null;
  }
  return result;
}

// Check the actual emitted text, not only the boxes supplied to compose.
// In particular a cap-centred word can hang below its nominal one-em box.
function visible(page: Composed, e: Placed, outer: number[], k: number, inset: number) {
  const [x, y, w, h] = outer;
  const value = saidBy(e);
  for (const item of page.items) {
    if (item.kind !== 'text' || item.text !== value || item.alpha <= 0 || item.color.alpha <= 0 ||
        item.clip || (item.fit ?? 1) !== 1 || !(item.sizePx > 0)) continue;
    // A plate can be shorter than the em box. Identify its word by
    // centre, then require the actual vertical ink to fit below.
    const r = item.rect, mid = r.x + r.width / 2, centre = r.y + r.height / 2;
    if (mid < x * k || mid > (x + w) * k || centre < y * k || centre > (y + h) * k) continue;
    const caps = capsOf(item.sizePx, item.weight), rise = ascentOf(item.sizePx, item.weight);
    if (caps === null || rise === null) continue;
    const baseline = item.caps || item.ink ? inkRow(r, caps, 0, 1) : lineBase(item, 1);
    if (baseline === null) continue;
    const base = baseline - (item.lift ?? 0);
    if (base - rise >= (y + inset) * k &&
        base + (hangOf(value, item.sizePx, item.weight) ?? 0) <= (y + h - inset) * k) return { top: (base - caps) / k };
  }
  return null;
}

function allocate(core: Core, file: LayoutFile, input: HandToolInput, opt: ComposeOptions, prepared?: LayoutFile) {
  const s = core.state(), ui = core.ui(), lay = core.layout(), k = lay.pxPerUnit;
  const hand = s?.run.overlay, moment = ui.handMoment;
  const next = hand?.kind === 'hand' && hand.handNo === 2;
  if (!s || hand?.kind !== 'hand' || hand.cards.length !== 3 || (!next && hand.handNo !== 1) || hand.op !== 1 ||
      s.run.frozen || s.run.end !== null || s.run.pause !== null || hand.banishAsk !== null ||
      !(s.run.gateTick >= hand.inputFrom) || ui.handMode !== 'pick' || ui.handFocus || ui.controllerLost ||
      ui.lesson?.device !== 'touch' || ui.handLessonBefore || ui.look !== undefined || moment?.name !== 'rest' ||
      moment.before || moment.parts.tools !== 1 || moment.parts.cards.some(c => c.light !== 1 || c.rise !== 1 || c.fall !== 0) ||
      !core.window().touch || core.fixed() || core.banner() || core.screen().moment !== HAND_STANDARD.moment ||
      core.screen().id !== HAND_STANDARD.id || core.store.textSizePct() !== file.text_scale * 100 ||
      JSON.stringify(lay) !== JSON.stringify(referenceLayout(family)) ||
      input.lastDevice !== 'pointer' || !input.fingerLast || opt.words !== words || opt.nameOf !== nameOf ||
      !opt.overScene || !opt.cut || !opt.well || !opt.iconWidth || opt.shut !== core.shut || opt.deviceScale !== k) return null;
  const hosts = prepared?.elements ?? structuredClone(file.elements);
  // prepareHand applies the sparse lesson delta itself. Never rebind the
  // resulting children, copy the depth or substitute measurement words.
  const refs = prepared ? hosts.filter(e => e.text_key === FIRST_CARD || e.text_key === CARD_TOOLS)
    : bindGeneratedLesson(hosts, file, s, ui);
  if (next) {
    if (refs.length || !ui.lessonsSeen?.includes(FIRST_CARD) || !ui.lessonsSeen.includes(CARD_TOOLS) ||
        firstHandLesson(s, ui) || core.handSubmittedPair()) return null;
  } else if (refs.length !== 2 || refs[0].text_key !== FIRST_CARD || refs[1].text_key !== CARD_TOOLS) return null;
  const faces = bindGeneratedFace(hosts, file, s, ui);
  const dial = planHandDial(hosts, file, s, ui, input, lay);
  if (faces.length !== hand.cards.length || !dial.band || dial.result.status !== 'bound' ||
      Object.values(dial.result.told).some(v => v !== 'ready')) return null;
  bindGeneratedHud(hosts, file, s, ui, core.flashing());
  const title = bindGeneratedTitle(hosts, file, s, ui);
  if (!title.ok) return null;
  const cut = title.elements.findIndex(e => e.role === 'row' && e.name.startsWith('card '));
  if (cut < 0 || title.elements.slice(cut + faces.length).some(e => !e.name.startsWith('tool '))) return null;
  const head = title.elements.slice(0, cut);
  const box = (name: string) => head.find(e => e.name === name)!.box!;
  const { focus, height, outer } = dial.band;
  const bottom = safe.y + safe.height, edge = bottom - focus, margin = lay.heightPx / k - edge;
  const tools = dial.columns.map(e => put(e, e.box![0], edge - height, e.box![2], height));
  const plate = box('head plate'), pill = box('head pill'), shade = box('hint shade');
  const letters = capsOf(phone.letters_pt, styles.styles.title.weight)!;
  const hint = next ? head.find(e => e.name === 'hint' && e.text_key === 'run.card.hint_read_all'
    && !e.hidden && !e.text && !e.depth && e.box) : undefined;
  if (next && !hint) return null;
  const caps = capsOf(sizeAt(hint ?? refs[0], file), styles.styles.small_bold.weight)!;
  plate[1] = round(margin - (plate[3] - letters) / 2);
  const heading = box('head word');
  const shift = plate[1] + (plate[3] - heading[3]) / 2 - heading[1];
  for (const e of head) if (e.box && (e.name === 'head word' || e.depth === HAND_DEPTHS.rest ||
      e.depth === HAND_DEPTHS.strike)) e.box[1] += shift;
  pill[1] = foot(plate) + inputs.heading.clear_pt;
  const inner = focus + p.shade_pad_pt[1];
  const delta = round(foot(pill) + inner - (shade[3] - caps) / 2) - shade[1];
  const anchors = faces.map(f => f.row.children!.find(e => e.name.startsWith('badge '))!.box!);
  const rise = -anchors[0][1];
  shade[1] += delta;
  const top = next ? up(foot(shade) + inputs.lesson.clear_pt + rise + inputs.lesson.guard_reserve_grains / 10)
    : round(faces[0].row.box![1] + delta);
  const lessons = head.filter(e => refs.some(r => r.text_key === e.text_key));
  if (lessons.length !== refs.length) return null;
  const captions = hint ? [hint] : lessons;
  for (const e of captions) e.box![1] += delta;
  const slots = head.filter(e => /^(weapon|relic) slot /.test(e.name));
  const reserved = hosts.filter(e => /^(weapon|relic) slot \d+$/.test(e.name));
  const health = head.find(e => e.text_key === 'run.hud.health' && !e.hidden);
  if (!health || JSON.stringify(health.vars) !== JSON.stringify(healthVars(s.rider)) ||
      !reserved.length || reserved.some(e => e.hidden || !slots.some(v => v.name === e.name &&
        !v.hidden && JSON.stringify(v.box) === JSON.stringify(e.box))) ||
      slots.some(e => end(e.box!) + clear > shade[0] || foot(e.box!) + clear > top - rise) ||
      end(box('health bar')) + clear > plate[0] || end(plate) + clear > box('gold plate')[0] ||
      plate[1] < foot(box('experience bar')) || foot(pill) + inputs.lesson.pill_clear_pt > shade[1] ||
      end(shade) > safe.x + safe.width || top - rise - foot(shade) < inputs.lesson.clear_pt ||
      anchors.some(tag => -tag[1] !== rise) || inner < focus + clear) return null;
  // Share the safe span less two focus strokes. The centre takes one
  // partner gap more than the outside pair; no layout coordinates stored.
  const span = safe.width - 2 * (focus + phone.card_gap_pt);
  const side = (span - gap) / faces.length, h = round(edge - height - inner - top);
  let x = safe.x + focus;
  const rows: Placed[] = [];
  for (const [i, f] of faces.entries()) {
    const w = side + (i === 1 ? gap : 0);
    const row = seat(f, file, x, top, w, h, next);
    if (!row) return null;
    rows.push(row);
    x += w + phone.card_gap_pt;
  }
  const owners = [...rows, ...tools];
  let upper: number[] | null = null;
  if (next) {
    const left = end(shade) + clear, right = safe.x + safe.width;
    const start = Math.max(foot(box('Pause')) + focus, foot(box('gold plate')), foot(box('kills plate'))) + clear;
    const stop = top - Math.max(floors.finger_pt / 2, rise + focus) - clear;
    if (left <= Math.max(end(plate), end(pill)) + clear || stop <= start || left >= right) return null;
    upper = [left, start, right - left, stop - start];
  }
  const bays = panels(file, faces, owners, outer.left - clear, outer.right + clear,
    bottom - height - inputs.tools.count_rise_pt, focus, upper);
  if (!bays || bays.size !== owners.length) return null;
  const d = ui.handDetail, active = d && ('card' in d ? rows[d.card]?.name : d.tool);
  if (d && (!active || !bays.has(active) || ('card' in d && 'tool' in d))) return null;
  const panelsNow = active ? bays.get(active)! : [];
  const depth = HAND_DEPTHS.behindPip;
  const elements = [...head, ...rows, { name: depth, depth }, ...tools, ...panelsNow];
  if (prepared && refs.some((e, i) => !e.depth || lessons[i] !== e)) return null;
  return { elements, lessons, check };

  function check(page: Composed) {
  for (const [i, e] of owners.entries()) {
    const matches = page.controls.filter(c => c.id === controlId(e, i));
    const c = matches[0];
    if (matches.length !== 1 || c.name !== e.name || !c.enabled || c.unseen ||
        JSON.stringify(c.drawn) !== JSON.stringify(c.hit)) return null;
    const r: Rect = c.drawn;
    if ([r.x, r.y, r.width, r.height].some((v, j) => Math.abs(v - k * e.box[j]) > 1)) return null;
  }
  const headingInk = visible(page, head.find(e => e.name === 'head word')! as Placed, plate, k, 0);
  if (!headingInk || Math.abs(headingInk.top - margin) > rule.within_pt ||
      !visible(page, health as Placed, box('health bar'), k, 0)) return null;
  for (const e of captions) {
    const ink = visible(page, e as Placed, shade, k, 0);
    if (!ink || Math.abs(ink.top - foot(pill) - inner) > rule.within_pt ||
        (wordWidth(e, file) ?? Infinity) > e.box![2]) return null;
  }
  for (const owner of [...owners, ...panelsNow]) {
    const area = owner.box.slice();
    if (rows.includes(owner)) { area[1] -= rise; area[3] += rise; }
    for (const e of owner.children ?? []) if (saidBy(e)) {
      if ((wordWidth(e, file) ?? Infinity) > e.box![2] ||
          !visible(page, e as Placed, area, k, 0)) return null;
    }
  }
  return page;
  }
}

interface Ownership {
  previous: Composed | null;
  rest: { pointer: number; id: string; enabled: boolean } | null;
  taps: TapWatch;
  mixed: boolean;
  accepts(page: Composed, key: string): boolean;
  receive(page: Composed, key: string, frame: HandFrame): void;
}

// The tap identity crosses the transition into detail. A frame's lesson
// receipt cannot witness that transition: changing detail makes it stale.
function contact(core: Core, owner: Ownership, active: Tap | null): Tap | false | null {
  const { previous, taps, rest } = owner;
  const detail = core.ui().handDetail;
  if (owner.mixed !== false) return false;
  if (!rest) {
    const pointer = active?.pointer ?? 0;
    if (detail || taps.waits(pointer) || taps.other(pointer)) return false;
    return null;
  }
  const tap = taps.waiting(rest.pointer), screen = core.screen();
  if (!previous || !tap || (active && active !== tap) || tap.id !== rest.id || !rest.enabled ||
      tap.screen !== screen.id + '/' + screen.moment || !Number.isFinite(tap.x) || !Number.isFinite(tap.y)) return false;
  const hits = previous.controls.filter(b => !b.unseen && b.enabled &&
    tap.x >= b.hit.x && tap.x < b.hit.x + b.hit.width && tap.y >= b.hit.y && tap.y < b.hit.y + b.hit.height);
  if (hits.length !== 1 || hits[0].id !== rest.id ||
      !(rest.id.startsWith('card:') || rest.id.startsWith('run.card.tool_'))) return false;
  if (detail && ('card' in detail ? rest.id !== 'card:' + detail.card : hits[0].name !== detail.tool)) return false;
  return tap;
}

/** Start once before contact. The unowned path remains a measurement of
 * a separate specimen. The held path needs the exact reader object, an
 * uninterrupted pointer history and a synchronous gate from the caller.
 * The caller retains its ordinary page, kit and submission responsibilities. */
export function measureHandArclet(core: Core, file: LayoutFile | null, small: ReturnType<typeof lineMeasure>) {
  const state = core.state(), hand = state?.run.overlay, ui = core.ui(), window = core.layout();
  if (!small || !file || file.shape !== family || file.text_scale !== 1.25 || !state ||
      file.screen_id !== HAND_STANDARD.id || file.screen !== 'Level-up cards, ' + HAND_STANDARD.moment ||
      hand?.kind !== 'hand' || ui.handDetail || ui.handFocus || !pristine(file.elements)) return null;
  const cards = hand.cards.slice();
  if (!inputs.tools.order.every(t => small(words('run.card.help_' + t), floors.text_pt * file.text_scale) > 0)) return null;
  const stamp = () => JSON.stringify([file, hand, state.build, state.xp, state.charges, state.rider, ui.handOpen,
    ui.lesson, ui.lessonsSeen, ui.handChain, core.window(), core.flashing()]);
  const initial = stamp();
  let targets: string | undefined, declined = false;
  let prior: WeakSet<Composed> | undefined, active: Tap | null = null;
  let latest: object | null = null, previousInk: string | undefined, watch: TapWatch | undefined;
  const held = () => loadedLaid(HAND_STANDARD.id, HAND_STANDARD.moment, family, core.store.textSizePct());
  return (input: HandToolInput & { ownership?: Ownership }, options: ComposeOptions): Composed | null => {
    if (declined) return null;
    declined = true;
    const turn = latest = {};
    if (core.state() !== state || state.run.overlay !== hand || core.layout() !== window || core.ui() !== ui ||
        cards.some((c, i) => hand.cards[i] !== c) || stamp() !== initial || (!targets && ui.handDetail)) return null;
    const owner = input.ownership;
    const next = hand.handNo === 2;
    if (!owner && (next || prior || file === held())) return null;
    if (next && owner && (owner.previous && JSON.stringify(owner.previous) !== previousInk ||
        active && (owner.rest ? owner.taps !== watch : watch?.waits(active.pointer) || watch?.other(active.pointer)))) return null;
    if (owner && (file !== held() || (prior
      ? !owner.previous || !prior.has(owner.previous) || signature(owner.previous) !== targets
      : targets || owner.previous !== null || owner.rest !== null))) return null;
    const tap = owner ? contact(core, owner, active) : null;
    if (tap === false) return null;
    const landing = next && tap ? JSON.stringify(tap) : undefined;
    try {
      const plan = allocate(core, file, input, options);
      if (!plan) return null;
      const valid = (page: Composed) => (!targets || targets === signature(page)) && stamp() === initial &&
        core.state() === state && state.run.overlay === hand && core.layout() === window && core.ui() === ui &&
        cards.every((card, i) => hand.cards[i] === card);
      let page: Composed | null;
      if (!owner) {
        page = plan.check(compose({ ...file, elements: plan.elements }, window, options));
        if (!page || !valid(page)) return null;
      } else {
        const key = (elements: E[]) => JSON.stringify([core.screen(), false, window, core.store.textSizePct(),
          options.scroll, core.saveStands(), elements]);
        const content = key(plan.elements);
        const laid = structuredClone(file);
        let accepted: Composed | null = null, snapshot: string | undefined;
        const seal = next ? prepareArcletReturn(core, file, laid, picture => latest === turn && picture === accepted &&
          snapshot === JSON.stringify(picture) && valid(picture) && held() === file &&
          input.ownership === owner && input.lastDevice === 'pointer' && input.fingerLast &&
          (!tap || landing === JSON.stringify(tap)) && contact(core, owner, tap) === tap)
          : core.prepareHand(file, laid);
        if (!seal) return null;
        const actual = allocate(core, file, input, options, laid);
        if (!actual) return null;
        // Check only the newly added lesson depths out of the comparison.
        // Keep the originals, by identity, in the file that gets composed.
        laid.elements = actual.elements;
        const keyed = laid.elements.map(e => actual.lessons.includes(e) ? { ...e, depth: undefined } : e);
        if (key(keyed) !== content) return null;
        page = actual.check(compose(laid, window, options));
        if (next && page) snapshot = JSON.stringify(page);
        if (!page || !valid(page) || !owner.accepts(page, content) || !valid(page) ||
            held() !== file || contact(core, owner, active) !== tap) return null;
        if (next) accepted = page;
        const frame = seal(page);
        if (!frame.current(file, page)) return null;
        owner.receive(page, content, frame);
        if (!frame.current(file, page) || !valid(page) || contact(core, owner, active) !== tap) return null;
        prior = new WeakSet([page]);
        active = tap;
        if (next) { previousInk = snapshot; watch = tap ? owner.taps : undefined; }
      }
      targets = signature(page);
      declined = false;
      return page;
    } catch { return null; }
  };
}
