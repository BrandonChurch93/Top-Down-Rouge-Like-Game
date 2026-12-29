// Ordinary second touch deal only. 037 / 038: all measurements come from
// the same input table as the first hand. Keep the same HUD, kit and ink
// guards, but budget the real gain and the longer Charges lesson up front.
// No generated forms, extra loads, replacement receipt or new hit handlers.
import type { State } from '../sim/contract/index';
import type { RunUiFacts } from './run-moments';
import { declineSecond, heldChoice, measuredUnitOpening, rememberSecond, secondOffer, secondOpeningRoom, secondRoom } from './second-window';
import { arcadePickCue } from './binders/g2/hand-flight';
import { settingNumber } from '../data/index';
import { views } from '../data/views';
import styles from '../data/ui/styles.json';
import { SKIP_FLOOR_XP } from '../sim/cards/index';
import { toolTold, type ToolTold } from '../sim/cards/told';
import { iconWidth } from './beside';
import { bindHud } from './bind';
import { firstHandLesson, handLessonPlates, handRoom } from './binders/first-hand-lesson';
import { captureHandFaces } from './binders/g2/hand-face';
import { entranceTravel, handCards, handRestStrip } from './binders/hand-parts';
import type { boundHandFrame } from './bound';
import { layPaint, laySidewaysPips, MUTATION_TAG, projectHandFrame } from './binders/level_up';
import { CARD_TOOLS, HAND_MOMENTS, platesOf, screens } from './binders/teach_captions';
import type { Line } from './card-lines';
import { HAND_STANDARD, runScreen } from './flow';
import { HAND_DEPTHS } from './hand-moment';
import { lightXp } from './hand-xp';
import { itemOf, showItem } from './item-art';
import { COMMITTED, frameIn } from './kit-register';
import plan from './lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile } from './layouts';
import { linesTold } from './line-break';
import { lineMeasure, saidBy } from './own-words';
import { kitInset } from './sheet-inset';
import { capsOf, deepTail, lineBase, stemRows } from './strip-words';
import { pinnedRect, type Pin, type WindowLayout } from './window-rule';
import { hasWords, words } from './words';
import { referenceGrid } from './transept-reference';
import { touchLesson } from './lay-transept-lesson';
import { pockets } from './lay-transept125';

const family = 'sideways_phone', f = plan.families[family];
const { picks: p, tools: t, floors, rule } = plan;
const [W, H] = f.window_pt, [cw] = f.card_pt;
const clear = rule.rows_clear_pt, step = p.step_min_pt, rise = p.tag_rise_pt;
const focus = styles.focus_ring, guard = focus.offset + focus.gold_w + focus.dark_w + clear;
const order = t.order as (keyof ToolTold)[];
const half = (n: number) => Math.ceil(n * 2) / 2;
const key = (text_key: string): E => ({ name: text_key, text_key });
const named = (name_id: string): E => ({ name: name_id + ' name', name_id });
const fact = (l: Line): E => ({ ...key(l.key), vars: { ...l.vars } });
const normal = (s: string) => s.replace(/\u2060/g, '').replace(/\s+/g, ' ').trim();
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const foot = (e: E) => e.box![1] + e.box![3];
type Face = ReturnType<typeof captureHandFaces>[number];

function need(ok: unknown, reason: string): asserts ok {
  if (!ok) throw new Error(reason);
}
function pinned(e: E, lay: WindowLayout) {
  const [x, y, width, height] = e.box!;
  const r = pinnedRect(lay, { x, y, width, height }, e.pin as Pin);
  return { l: r.x / lay.pxPerUnit, r: (r.x + r.width) / lay.pxPerUnit, b: (r.y + r.height) / lay.pxPerUnit };
}
function text(e: E, style: string, size: number, box: number[], lines = 1, line_height = 1): E {
  return { ...e, box, size, style, lines, line_height, scales: false, align: 'center' };
}
function wide(e: E, style: string, size: number) {
  const measure = lineMeasure(style);
  need(measure && saidBy(e), 'unknown word ' + e.name);
  return half(measure(saidBy(e), size));
}
function rows(e: E, file: LayoutFile) {
  const s = saidBy(e), measure = lineMeasure(e.style), size = e.size!;
  const beside = e.icon ? iconWidth(COMMITTED, { part: e.icon, pt: 1 }, e.icon_h!) + e.gap! : 0;
  const lines = linesTold(e, file, s, beside || undefined) ?? [s];
  need(measure && s && size >= floors.text_pt && (!e.text_key || hasWords(e.text_key))
    && normal(lines.join(' ')) === normal(s) && lines.length <= (e.lines ?? 1)
    && lines.every((v, i) => Math.max(measure(v, size), measure(v, size, i + 1 < lines.length))
      + beside <= e.box![2]), 'unfitted ' + e.name + ': ' + lines.join(' / '));
  return lines.length;
}

// Preserve both the line box and snapped ink envelope used by the first
// transept. The left wing starts below the relics, the right below Pause.
function inspection(file: LayoutFile, fields: E[], x: number, y: number, w: number, bottom: number, k: number): E {
  const pad = kitInset({}, file), inside = w - 2 * pad;
  const size = floors.text_pt, room = bottom - y;
  const sizePx = size * k, line = sizePx * p.line_height;
  // A one-line room at zero yields the painter's whole-point baseline under its top.
  const under = lineBase({ rect: { x: 0, y: 0, width: inside * k, height: line },
    sizePx, lineHeight: p.line_height, unit: k }, 1);
  need(under !== null, 'inspection baseline');
  let at = pad, last = 0;
  const children = fields.map((field, i) => {
    const style = i ? 'small' : 'small_gold';
    const e = text(field, style, size, [pad, at, inside, room],
      Math.floor(room / (size * p.line_height)), p.line_height);
    const n = rows(e, file);
    e.lines = n;
    e.box![3] = half(n * size * p.line_height);
    need(rows(e, file) === n, 'unstable line count');
    // capsOnPlates centres multi-line ink on the supplied middle, translating
    // the whole line box. Reserve both that box and the snapped ink, including
    // the tallest stem and deepest tail, before starting the next field.
    const weight = styles.styles[style].weight;
    const caps = capsOf(sizePx, weight), stem = stemRows(sizePx, weight), tail = deepTail(sizePx, weight);
    need(caps !== null && stem !== null && tail !== null, 'inspection face');
    const height = e.box![3] * k, depth = (n - 1) * line;
    const cap = n === 1 ? caps : Math.round(caps) + 1;
    const shift = n === 1 ? 0 : (line + cap) / 2 - under;
    const snap = (n === 1 ? 1 : k) / 2;
    const base = (height - depth + cap) / 2;
    const head = Math.min(0, shift, base - snap - stem);
    const reach = Math.max(height, height + shift, base + snap + Math.ceil(depth) + Math.ceil(tail));
    // Keep the plan gap between nominal fields and half a point of slack
    // beyond the two-point clear floor between occupied envelopes.
    const free = i ? last + clear * k + k / 2 : pad * k;
    e.box![1] = half(Math.max(at, (free - head) / k));
    last = e.box![1] * k + reach;
    at = foot(e) + p.tag_gap_pt;
    return e;
  });
  const h = half(last / k) + pad;
  need(h <= room && inside > 0, 'inspection height ' + h + '/' + room);
  return { name: 'inspection', role: 'read', fill: p.shade_fill, radius: p.plate_radius_pt,
    box: [x, y + (room - h) / 2, w, h], children };
}

function card(file: LayoutFile, o: Face, host: E, x: number, y: number, h: number, inspecting: boolean): E {
  const id = o.card.item, pad = p.card_pad_pt, inner = cw - 2 * pad;
  const mutation = o.mount ? [MUTATION_TAG] : [];
  const tagsDue = o.card.held ? [...mutation, 'run.card.badge_held'] : ['run.card.badge_new', ...mutation];
  need(id && o.card.isNew && o.card.rank === 1 && !o.told.ready && o.partner
    && o.partners.length && same(o.badges, tagsDue),
  'outside new offer');
  const band = Math.max(...['card.frame.default', 'card.frame.gold'].map(part =>
    frameIn(COMMITTED, part, host.slice_pt)?.band ?? Infinity));
  need(host.part === 'card.frame.default' && pad >= band + clear, 'card band');
  const pattern = host.children!.find(e => e.name.endsWith(' art'))!;
  function picture(item: string, box: number[]): E {
    const e = { name: item + ' art', picture: pattern.picture, fit: pattern.fit, box };
    showItem(e, item);
    need(e.picture && itemOf(e.picture) === item, 'missing art ' + item);
    return e;
  }
  const size = floors.text_pt;
  const tags = o.badges.map(k => {
    const icon = k === MUTATION_TAG ? 'icon.horseshoe' : undefined;
    const extra = icon ? iconWidth(COMMITTED, { part: icon, pt: 1 }, size) + p.tag_gap_pt : 0;
    const w = half(wide(key(k), 'badge_gold', size) + extra + 2 * p.tag_pad_pt);
    return text({ ...key(k), name: 'badge ' + words(k), part: 'pill.dark.plain',
      ...(icon ? { icon, icon_h: size, gap: p.tag_gap_pt } : {}) }, 'badge_gold', size, [0, -rise, w, 2 * rise]);
  });
  let left = (cw + p.tag_gap_pt - tags.reduce((a, e) => a + e.box![2] + p.tag_gap_pt, 0)) / 2;
  need(left >= pad, 'badges over rim');
  for (const tag of tags) { tag.box![0] = left; left += tag.box![2] + p.tag_gap_pt; }
  // Put the kind opposite EVO, not on a line above the well. The saved
  // row belongs to the mount's gain, never to a second copy of its badge.
  const wellY = Math.max(rise, band) + step;
  const well = f.icon_pt, ix = (cw - well) / 2, art = well - 2 * clear;
  const nameY = wellY + well + step, pipY = nameY + f.name_pt + step, bodyY = pipY + p.pip_pt + step;
  const n = settingNumber('rank_cap'), stride = p.pip_pt + p.pip_gap_pt;
  const evo = key('run.card.partner_evo'), ew = wide(evo, 'badge_gold', size) + 2 * clear;
  const ex = ix + well + p.partner_gap_pt, ey = wellY + p.partner_pt + p.partner_gap_pt;
  const partners = o.partners.map((item, i) =>
    picture(item, [ex + (ew - p.partner_pt) / 2, ey + i * (p.partner_pt + p.partner_gap_pt), p.partner_pt, p.partner_pt]));
  need(ex + ew <= cw - pad && foot(partners.at(-1)!) <= wellY + well, 'partner rail');
  const rail = ix - pad - p.partner_gap_pt;
  const kind = text(key(o.kindKey), 'ink_tag', p.kind_pt, [pad, wellY, rail, p.partner_pt]);
  const body = text(fact(o.effect), 'ink_text', f.line_pt,
    [pad, bodyY, inner, half(f.line_lines * f.line_pt * p.line_height)], f.line_lines, p.line_height);
  const gain = o.mount && text(fact(o.mount.gains), 'ink_text', size,
    [pad, foot(body) + step, inner, half(size * p.line_height)]);
  need(foot(gain || body) + band + plan.foot.clear_pt + clear <= h, 'insufficient room for attack and gain');
  // Even a passive offer must fit its eventual inspection without changing lanes.
  if (gain && !inspecting) rows(gain, file);
  const children: E[] = [
    kind,
    { name: 'well', part: 'well.art', box: [ix, wellY, well, well] },
    picture(id, [ix + clear, wellY + clear, art, art]),
    { name: 'evolution', fill: p.shade_fill, box: [ex, wellY, ew, p.partner_pt] },
    text(evo, 'badge_gold', size, [ex, wellY, ew, p.partner_pt]), ...partners,
    text(named(id), 'ink_name', f.name_pt, [pad, nameY, inner, f.name_pt]),
    ...Array.from({ length: n }, (_, i) => ({ name: 'pip ' + (i + 1), part: 'pips',
      state: i === 0 ? 'star filled' : 'diamond empty',
      box: [(cw - n * stride + p.pip_gap_pt) / 2 + i * stride, pipY, p.pip_pt, p.pip_pt] })),
    body, ...(gain && inspecting ? [gain] : []), ...tags,
  ];
  for (const e of children) if (e.style) rows(e, file);
  return { name: 'card ' + id, role: 'row', part: host.part, slice_pt: host.slice_pt, box: [x, y, cw, h], children };
}

function settle(file: LayoutFile, original: LayoutFile, state: State, ui: RunUiFacts, lay: WindowLayout,
    entranceFlash?: string, project?: typeof boundHandFrame) {
  const hand = state.run.overlay, m = ui.handMoment, k = lay.pxPerUnit;
  const due = firstHandLesson(state, ui);
  need(hand?.kind === 'hand' && m && m.name === (entranceFlash === undefined ? 'rest' : 'entrance') &&
    file.screen_id === HAND_STANDARD.id &&
    due?.moment === HAND_MOMENTS.second && same(due.keys, [CARD_TOOLS]), 'not teaching charges');
  const lesson = loadedLayout(screens[0], due.moment, family, 100), wave = loadedLayout('hud', 'hud_wave', family, 100);
  need(lesson && wave, 'held forms');
  // Read the source, not a generated line and not a previous sealed copy.
  const units = structuredClone(platesOf(lesson.elements)), gap = handRoom(lesson);
  const { plate, lines } = units[0], caption = lines[0], studs = plate.children!.filter(e => e.part === 'plate.lesson.stud');
  need(units.length === 1 && lines.length === 1 && !plate.hidden && !caption.hidden && !caption.depth &&
    caption.text_key === CARD_TOOLS && plate.children!.includes(caption) && studs.length === 2 &&
    gap !== null && gap >= plan.lesson.clear_pt &&
    same(platesOf(original.elements).map(u => u.lines.map(e => e.text_key)), [[CARD_TOOLS]]), 'missing carried lesson');
  const strip = structuredClone(wave.elements.filter(e => !!e.pin));
  bindHud(strip, state);
  const on = m.name === 'entrance' ? strip : handRestStrip(strip);
  const slots = on.filter(e => /^(weapon|relic) slot /.test(e.name));
  const pause = on.find(e => e.role === 'pause')!, xp = on.find(e => e.part === 'bar.xp.track')!;
  const [field, dim] = structuredClone(file.elements.slice(0, 2));
  need(field.bleed && dim.dim === 'play' && pause && xp && slots.filter(e => !e.hidden && e.part === 'slot.hud').length === 12,
    'strip unavailable');
  pause.state = 'dimmed';
  dim.light = m.parts.field;
  const gear = slots.filter(e => !e.hidden).map(e => pinned(e, lay));
  const gearEnd = Math.max(...gear.map(r => r.r)), gearFoot = Math.max(...gear.map(r => r.b));
  const floor = (lay.safe.y + lay.safe.height) / k, margin = H - floor;
  const edge = lay.safe.x / k, far = edge + lay.safe.width / k;
  const L = f.letters_pt, head = key('run.card.title'), ink = capsOf(L, styles.styles.title.weight)!;
  const tw = wide(head, 'title', L) + 2 * p.plate_pad_pt[0];
  need(ink && margin >= pinned(xp, lay).b + clear && tw <= plan.heading.plate_max_pt
    && (W - tw) / 2 >= pinned(on.find(e => e.name === 'health bar')!, lay).r + clear
    && (W + tw) / 2 <= pinned(on.find(e => e.name === 'gold plate')!, lay).l - clear, 'heading guard');
  const title = text(head, 'title', L, [(W - tw) / 2, margin - (L - ink) / 2, tw, L]);
  const level = { ...key('run.hud.level'), vars: { run_level: state.xp.level } };
  const pw = wide(level, 'number', p.pill_letters_pt) + 2 * p.pill_pad_pt;
  const pill = text({ ...level, part: 'pill.dark', name: 'head pill' }, 'number', p.pill_letters_pt,
    [(W - pw) / 2, margin + f.pill_pt[0] - f.margin_pt, pw, f.pill_pt[1] - f.pill_pt[0]]);
  const lane = referenceGrid(lay) ? touchLesson(lesson, lay, plate, lines, pill, gearEnd, gearFoot, gap) : null;
  let upper: number;
  if (lane) upper = lane.upper;
  else {
    const ph = plate.box![3], pad = caption.box![0], oldW = plate.box![2];
    const w = Math.min(oldW, W - 2 * (gearEnd + guard));
    const y = half(foot(pill) + clear);
    plate.box = [(W - w) / 2, y, w, ph];
    studs[1].box![0] -= oldW - w;
    const ch = half(caption.size! * p.line_height);
    caption.box = [pad, (ph - ch) / 2, w - 2 * pad, ch];
    caption.line_height = p.line_height;
    upper = y + (ph - capsOf(caption.size!, styles.styles.small_bold.weight)!) / 2 - foot(pill);
  }
  for (const e of [title, pill, caption]) rows(e, file);
  const countTop = floor - f.tool_pt - t.count_rise_pt;
  const top = Math.max(foot(plate) + gap, gearFoot + clear) + rise;
  const height = Math.floor((countTop - upper - top) * 2) / 2;
  const faces = captureHandFaces(state), hosts = handCards(file.elements);
  need(faces.length === settingNumber('hand_size') && hosts.length === faces.length
    && upper >= guard && height <= f.card_pt[1], 'card lane');
  const dx = cw + f.card_gap_pt, x = (W - faces.length * dx + f.card_gap_pt) / 2;
  const detail = ui.handDetail;
  const cards = faces.map((o, i) => card(file, o, hosts[i], x + dx * i, top, height,
    !!detail && 'card' in detail && detail.card === i));

  // Preserve the circular count anchor. The XP plate extends past its
  // owner's hit; space the last pair for that paint plus a full focus ring.
  const d = f.tool_pt, r = d / 2, badge = t.count_pt, side = d * t.icon_share;
  const xpWidth = d + f.tool_gap_pt, riseOfCount = t.count_rise_pt;
  const offset = Math.round((r + Math.sqrt(r ** 2 - (r + riseOfCount - badge / 2) ** 2) - badge / 2) * 10) / 10;
  const stride = Math.ceil(Math.max(xpWidth, offset + badge + guard + xpWidth / 2 - r));
  const told = toolTold(state, hand), amount = Math.max(SKIP_FLOOR_XP, Math.floor(hand.cost * settingNumber('skip_xp_share')));
  const tools = order.map((id, i): E => {
    const name = 'tool ' + id, skip = id === 'skip';
    const spent = told[id] === 'used';
    need((spent || told[id] === 'ready') && file.elements.some(e => e.name === name && e.kind === 'tool'), 'tool not ready');
    const mark = text(skip ? { ...key('run.card.tool_skip_xp'), vars: { xp: amount }, part: 'badge.count.wide' }
      : { name: name + ' count', text: String(state.charges[id]), part: 'badge.count' },
    skip ? 'number_gold' : 'number', t.figure_pt, [skip ? r - xpWidth / 2 : offset, 0, skip ? xpWidth : badge, badge]);
    rows(mark, file);
    return { name, kind: 'tool', role: 'secondary', ...(spent ? { state: 'dimmed' } : {}),
      box: [(W - (order.length - 1) * stride - d) / 2 + i * stride,
      countTop, d, riseOfCount + d], children: [
      { name: name + ' rim', part: 'button.round.' + (skip || spent ? 'iron' : 'gold'), box: [0, riseOfCount, d, d] },
      { name: name + ' icon', icon: 'icon.tool.' + id + (skip || spent ? '.light' : ''), icon_h: side,
        box: [r - side / 2, badge + clear, side, side] },
      mark,
    ] };
  });
  const right = W - x + guard;
  // Allow for stripWords centring the boxed control on the held top-right plates.
  const plates = on.filter(e => e.name === 'gold plate' || e.name === 'kills plate');
  need(plates.length === 2 && plates.every(e => e.pin === pause.pin && e.box && !e.hidden), 'pause row');
  const pauseFoot = Math.max(pinned(pause, lay).b,
    ...plates.map(e => pinned(e, lay).b - e.box![3] / 2 + pause.box![3] / 2));
  const rightWing = (fields: E[]) => inspection(file, fields, right, pauseFoot + guard, far - right, floor, k);
  const sheets = lane ? pockets(file, lay, faces, cards, tools, {
    left: plate.box![0] + plate.box![2] + guard, above: pauseFoot + guard, below: lane.tag - guard,
  }) : faces.map((o, i) => {
    const fields = [named(o.card.item!), ...(o.element ? [fact(o.element)] : []), ...o.body.map(fact),
      ...(o.mount ? [fact(o.mount.stageWord), fact(o.mount.name), fact(o.mount.benefit)] : []), fact(o.partner!)];
    if (i === faces.length - 1) {
      // Prefer the side opposite the finger. If the gear leaves too little
      // height, the row still has a second unused wing clear of every hit.
      try { return inspection(file, fields, edge, gearFoot + guard, x - guard - edge, floor, k); }
      catch { return rightWing(fields); }
    }
    return rightWing(fields);
  }).concat(order.map(id => rightWing([key('run.card.help_' + id)]))).map(e => [e]);
  const sheet = detail && ('card' in detail ? sheets[detail.card] : sheets.slice(cards.length)[tools.findIndex(e => e.name === detail.tool)]);
  need(!detail || sheet, 'unknown inspection');
  // A one-line title takes the centre of its backing in capsOnPlates.
  // Trim both pads equally at the XP boundary, not just the top one.
  const titlePad = Math.min(p.plate_pad_pt[1], margin - pinned(xp, lay).b - clear);
  const elements: E[] = [field, ...on.filter(e => !slots.includes(e)), dim, ...slots,
    { name: 'head plate', fill: p.plate_fill, radius: p.plate_radius_pt,
      box: [(W - tw) / 2, margin - titlePad, tw, ink + 2 * titlePad] }, title, pill,
    ...cards, ...tools, ...(sheet || [])];
  need(handLessonPlates(due, { elements }, { elements: [plate] }).length === 1, 'plate collision');
  if (m.name === 'entrance') {
    // Budget the whole row and both inspection wings before posing any
    // part. None of this page is an offer, including the equality beat.
    elements.push(plate);
    lightXp(xp, m.parts.xpPulse, entranceFlash);
    const ceiling = title.box![1] - (margin - pinned(xp, lay).b);
    const travel = entranceTravel(elements, title, [cards[0]], ceiling, W, countTop - clear, capsOf);
    need(travel, 'missing entrance room');
    travel.rises = cards.map(() => travel.rises[0]);
    layPaint(elements, travel, row => row.children!.filter(e => e.part === 'pips'));
    need(project, 'missing entrance projection');
    const posed = project(elements, m, { steady: entranceFlash !== views.hitFlashMostPerS.order[0], travel });
    // Only the displacement is snapped. Mark controls inert AFTER the
    // parts reader, which identifies a repeated open card by matching rims.
    for (const row of handCards(posed)) row.box![1] = top + Math.round((row.box![1] - top) * k) / k;
    for (const e of [...cards, ...tools]) posed[elements.indexOf(e)].state = 'dimmed';

    const shade = elements.find(e => e.name === 'head plate')!;
    const light = m.stage.words?.light ?? 0;
    if (!light) shade.hidden = pill.hidden = true;
    else {
      const [x, y, width, height] = posed[elements.indexOf(title)].box!;
      const h = shade.box![3] * height / L;
      shade.box = [x, y + (height - h) / 2, width, h];
      shade.opacity = pill.opacity = light;
      const roll = m.parts.roll, old = roll < .5;
      if (old) pill.vars = { run_level: hand.level - 1 };
      if (roll > 0 && roll < 1) {
        const [, , width, height] = pill.box!;
        const inset = (height - pill.size!) * Math.abs(.5 - roll);
        const label = { ...pill, name: 'head level', valign: old ? 'top' : 'bottom',
          box: [0, old ? inset : 0, width, height - inset] };
        delete label.part;
        delete label.opacity;
        delete pill.text_key;
        delete pill.vars;
        pill.children = [label];
      }
    }
    return { ...original, elements: posed };
  }
  need(secondOffer(ui, [...cards, ...tools]), 'changed geometry');
  if (m.parts.pipBreath != null) laySidewaysPips(elements);
  // Rest builds a fresh title. Keep the painter's seats around its letters
  // without replaying the entrance or changing the accepted control map.
  const mark = (depth: string): E => ({ name: depth, depth });
  title.depth = HAND_DEPTHS.words;
  elements.splice(elements.indexOf(title), 1, mark(HAND_DEPTHS.behindWords), title, mark(HAND_DEPTHS.overWords));
  return { ...file, elements: [...elements, plate] };
}

export function openingTransept(source: LayoutFile, ordinary: LayoutFile, state: State, ui: RunUiFacts,
    sibling: (moment: string) => LayoutFile | null, view: unknown, project: typeof boundHandFrame, flashing?: string): LayoutFile {
  if (view !== undefined || flashing === undefined || !views.hitFlashMostPerS.order.some(v => v === flashing))
    return ordinary;
  try {
    const room = secondOpeningRoom(ui, state, source);
    const moment = runScreen(state, ui).moment;
    if (!room || !moment || source === ordinary || sibling(moment) !== source) return ordinary;
    const posed = settle(source, ordinary, state, ui, room, flashing, project);
    if (room.pxPerUnit === 1) measuredUnitOpening(ui);
    return posed;
  } catch {
    return ordinary;
  }
}

export function secondTransept(source: LayoutFile, ordinary: LayoutFile, state: State, ui: RunUiFacts,
    sibling: (moment: string) => LayoutFile | null, view: unknown, flashing?: string): LayoutFile {
  const m = ui.handMoment;
  if (m?.name === 'choice' && m.chosen != null && flashing !== undefined && view === undefined) {
    const held = heldChoice(ui, state, source);
    if (!held) return ordinary;
    const hud = loadedLayout('hud', 'hud_wave', family, 100);
    const roots = held.rest.elements.filter(e => e.part !== 'plate.lesson');
    const gear = roots.filter(e => /^(weapon|relic) slot /.test(e.name));
    const row = handCards(roots)[m.chosen], item = m.before?.[m.chosen]?.item;
    const art = row?.children?.filter(e => e.picture && itemOf(e.picture) === item);
    const cue = hud && row && arcadePickCue(m, state, held.layout, gear, { ...row, children: art }, hud);
    if (!cue) return ordinary;
    const elements = projectHandFrame(roots, m, { steady: flashing !== views.hitFlashMostPerS.order[0], separateFlight: true });
    return { ...ordinary, elements: [...elements.map(e => {
      if (e.role === 'row' || e.kind === 'tool') return { ...e, role: 'read' };
      if (e.dim === 'play') return { ...e, light: m.parts.field };
      if (e.name === 'head plate' || e.name === 'head pill') return { ...e, opacity: m.stage.words?.light ?? 0 };
      return e;
    }), ...cue] };
  }
  const room = secondRoom(ui, state, source, view, flashing);
  if (!room) return ordinary;
  try {
    const moment = runScreen(state, ui).moment;
    need(moment && source !== ordinary && sibling(moment) === source, 'foreign source');
    const rest = settle(source, ordinary, state, ui, room);
    rememberSecond(ui, rest);
    return rest;
  } catch {
    // Never change lanes on a later press once this visit stood ordinary.
    declineSecond(ui);
    return ordinary;
  }
}
