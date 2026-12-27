// Private tablet trial, first deal only. Feed the ordinary bound page and the
// same facts used to make it. Nothing here promotes a standing stock picture.
// The two entry points belong together: observe down BEFORE refreshing hits;
// after choosing a layout, compose normally and seal only once the kit holds.
import type { HandFrame } from '../../../app/hand-submit';
import type { terrace, terraceTouch } from '../../../app/hand-terrace';
import { settingNumber, settingNumbers } from '../../../data/index';
import rules from '../../../data/ui/rules.json';
import styles from '../../../data/ui/styles.json';
import { views } from '../../../data/views';
import { toolTold, type ToolTold } from '../../../sim/cards/told';
import { optionNumber } from '../../../sim/contract/state';
import { ticksAtRate, ticksOf } from '../../../sim/contract/ticks';
import { iconWidth } from '../../beside';
import { bossStands } from '../../bind';
import { bound, boundHandFrame } from '../../bound';
import { partnerItems, type Line } from '../../card-lines';
import { pctOf } from '../../chest-extras';
import { compose, iconPart, type Composed } from '../../compose';
import { HAND_STANDARD } from '../../flow';
import { HAND_DEPTHS } from '../../hand-moment';
import { topFileOf } from '../../hud-top';
import { itemAddress, itemOf, showItem } from '../../item-art';
import { COMMITTED, frameIn, wellOf } from '../../kit-register';
import inputs from '../../lay-hand.inputs.json';
import { loadedLayout, type LayoutElement as E, type LayoutFile as File } from '../../layouts';
import { linesTold } from '../../line-break';
import { LINE_HEIGHT, lineMeasure, needOf, saidBy } from '../../own-words';
import { LiveLesson } from '../../run-moments';
import { inkAir, kitInset } from '../../sheet-inset';
import { capsOf, hangOf, inkRow, stemRows } from '../../strip-words';
import { sizeAt } from '../../text-size';
import { blockRect, designBox, layoutWindow, referenceSize, textScales, type Rect } from '../../window-rule';
import { hasWords, nameOf, words } from '../../words';
import { firstHandLesson, handRoom, handRoomPct, underLesson } from '../first-hand-lesson';
import { handDetail, REASON, type HandDetail } from '../hand-detail';
import { entranceTravel, handCards, handHeading, handTools, laysNew } from '../hand-parts';
import { CARD_TOOLS, FIRST, FIRST_CARD, HAND_MOMENTS, platesOf, screens } from '../teach_captions';
import { flightArtBox, settledPicture } from './hand-flight';
import { generatedHudTarget, type GeneratedHudTarget } from './hand-hud';
import { captureHandFaces } from './hand-face';
import { centredTablet, replaceCovered } from './hand-cloister-rows';

type Draw = Parameters<typeof terrace>[1];
type Input = ReturnType<Draw['command']>;
type Offer = ReturnType<typeof captureHandFaces>[number];
type Core = Draw['core'];
const { rule, picks, floors } = inputs;
const { offset, gold_w, dark_w } = styles.focus_ring;
const clear = rule.rows_clear_pt, space = clear + offset + gold_w + dark_w;
const gap = picks.tag_gap_pt;
const family = 'ipad', safe = designBox(family), ref = referenceSize(family);
const right = safe.x + safe.width, middle = safe.x + safe.width / 2;
const x = (e: E) => e.box![0]!, y = (e: E) => e.box![1]!;
const w = (e: E) => e.box![2]!, h = (e: E) => e.box![3]!;
const end = (e: E) => x(e) + w(e), foot = (e: E) => y(e) + h(e);
const visible = (e: E) => !e.hidden && (e.opacity ?? 1) > 0;
const children = (e: E) => (e.children ?? []).filter(visible);
const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
const plain = (s: string) => s.replace(/[\s\u2060]+/gu, ' ').trim();
const meets = (a: Rect, b: Rect, air = 0) => a.x < b.x + b.width + air && b.x < a.x + a.width + air
  && a.y < b.y + b.height + air && b.y < a.y + a.height + air;
const inside = (a: Rect, b: Rect) => a.width > 0 && a.height > 0 && a.x >= b.x && a.y >= b.y
  && a.x + a.width <= b.x + b.width && a.y + a.height <= b.y + b.height;
const rect = (e: E): Rect => ({ x: x(e), y: y(e), width: w(e), height: h(e) });
const label = (v: Line): E => ({ name: v.key, text_key: v.key, vars: { ...v.vars } });
function span(e: E, f: File, s = saidBy(e)) {
  const m = lineMeasure(e.style, undefined, e.tracking_em);
  if (!s || !m || !e.size || sizeAt(e, f) < floors.text_pt || (e.text_key && !hasWords(e.text_key))) return Infinity;
  return m(s, sizeAt(e, f));
}
function one(e: E, f: File) {
  const extra = e.icon && e.icon_h ? iconWidth(COMMITTED, { part: iconPart(e.icon), pt: 1 }, e.icon_h) + (e.gap ?? 0) : 0;
  return span(e, f) + extra <= w(e);
}

// Change neither the wording nor the font to get a break. The composer's
// result at the final height must agree with the trial, including every word.
function block(f: File, src: E, type: E, room: number) {
  const { style, size, scales, line_height } = type;
  const e: E = { ...src, style, size, scales, line_height, align: 'center', lines: 1 };
  if (!(room > 0 && Number.isFinite(span(e, f)))) return null;
  const pitch = sizeAt(e, f) * (line_height ?? LINE_HEIGHT);
  const text = saidBy(e);
  e.box = [0, 0, room, pitch];
  if (span(e, f) <= room) return e;
  e.lines = 2;
  e.box[3] = 2 * pitch;
  const lines = linesTold(e, f, text);
  if (!lines?.length || plain(lines.join(' ')) !== plain(text) || lines.some(s => span(e, f, s) > room)) return null;
  e.box[3] = lines.length * pitch;
  e.lines = lines.length;
  return same(linesTold(e, f, text), lines) ? e : null;
}

// LR321(3), LR481(1,3): spend only spare side padding, in whole points.
// Keep the full measure if the two-line target still cannot be reached.
function twoLineDescription(f: File, row: E, line: Line, body: E, usual: E, pad: number) {
  const frame = row.part && frameIn(COMMITTED, row.part, row.slice_pt);
  if (!frame || usual.lines! <= 2) return usual;
  const air = kitInset({}, f);
  const floor = Math.ceil(Math.max(air, frame.band + air / 4));
  for (let inset = pad - 1; inset >= floor; inset--) {
    const trial = block(f, label(line), body, w(row) - 2 * inset);
    if (trial && trial.lines! <= 2) return trial;
  }
  return usual;
}

// A one-line name is centered by capitals, not by its line box. Split
// only the missing clearance around its tail, in whole points. Neither
// the header above nor the first stem below may pay for the change.
function clearRank(f: File, row: E, name: E, rank: E, body: E) {
  if (name.lines !== 1 || pctOf(f.text_scale) !== 125) return;
  const weight = (e: E) => (styles.styles as Record<string, { weight: number }>)[e.style!]?.weight;
  const size = sizeAt(name, f), bold = weight(name), text = weight(body);
  if (!bold || !text) return;
  const tail = hangOf(saidBy(name), size, bold), caps = capsOf(size, bold), rise = stemRows(size, bold);
  if (!tail || !caps || !rise) return;
  const top = y(row) + y(name), base = inkRow({ ...rect(name), y: top }, caps, 0, 1);
  const pips = children(rank), start = y(row) + y(rank);
  const first = start + Math.min(...pips.map(y)), last = start + Math.max(...pips.map(foot));
  const missing = Math.ceil(base + tail + clear - first);
  if (missing <= 0) return;
  const lift = Math.floor(missing / 2), drop = missing - lift;
  const px = sizeAt(body, f), high = capsOf(px, text), stems = stemRows(px, text);
  if (!high || !stems || base - rise - lift < top) return;
  // capsOnPlates centers a block of full lines by its first capital
  // rows through its last baseline. The line's own ascent cancels.
  const firstLine = { ...rect(body), y: y(row) + y(body), height: h(body) / body.lines! };
  const next = inkRow(firstLine, body.lines === 1 ? high : Math.round(high) + 1, 0, 1);
  if (next - stems - last - drop < clear) return;
  name.box![1] -= lift;
  rank.box![1] += drop;
}

// The left well keeps both of its original dimensions. The adjacent column
// reads kind / marked partner, name, rank; the body has the full inner width.
// On a demanded comparison only, extend the body below its fixed first line.
function face(f: File, row: E, offer: Offer, title: E, body: E, partner: E, replacement: boolean, paired: boolean) {
  const { card, partners } = offer;
  const all = children(row);
  const [kind, ...tags] = all.filter(e => e.name.startsWith('badge '));
  const art = all.find(e => e.name.endsWith(' art')), well = all.find(e => e.part === 'well.art');
  const rank = all.find(e => e.name.endsWith(' rank'));
  const mates = all.filter(e => e.picture && / picture \d+$/.test(e.name));
  if (!card.item || (!card.isNew && !replacement) || !offer.partner || !art?.picture || !well || !rank
      || partners.length !== (paired && card.kind === 'relic' ? 2 : 1)
      || mates.length !== partners.length || itemOf(art.picture) !== card.item || !kind || kind.text_key !== offer.kindKey
      || (card.isNew ? !tags.length : tags.length !== 0) || !same(tags.map(t => t.text_key), offer.badges)
      || ![kind, ...tags].every(e => one(e, f)) || !offer.body.length) return null;
  const pad = Math.ceil(kitInset(row, f)), inner = w(row) - pad * 2;
  const rise = h(tags[0] ?? kind) / 2, start = Math.max(pad, rise + clear);
  const across = tags.reduce((s, tag) => s + w(tag) + gap, -gap);
  if (across > inner || tags.some(t => h(t) !== rise * 2)) return null;
  let left = (w(row) - across) / 2;
  for (const tag of tags) { tag.box = [left, -rise, w(tag), h(tag)]; left = end(tag) + gap; }
  const rightStart = pad + w(well) + gap, room = w(row) - pad - rightStart;
  const evo: E = { name: row.name + ' evo', text_key: 'run.card.partner_evo', style: 'ink_tag',
    size: partner.size, scales: partner.scales, line_height: 1 };
  const mark = Math.ceil(span(evo, f));
  const band = Math.max(h(kind), ...mates.map(h), sizeAt(evo, f));
  // A redraw or second portrait can widen the header. Pack the
  // internal spaces first; never scale the glyphs, picture or well.
  const content = w(kind) + mates.reduce((a, e) => a + w(e), 0) + mark;
  const spaces = mates.length + 1;
  const between = replacement || paired ? Math.max(clear, Math.min(gap, (room - content) / spaces)) : gap;
  const length = content + spaces * between;
  const pips = children(rank);
  if (length > room || w(rank) > room || pips.length !== settingNumber('rank_cap')
      || pips.some((p, i) => p.part !== 'pips' || !p.state?.includes(i < card.rank ? 'filled' : 'empty'))) return null;
  pips[card.rank - 1]!.state = 'star filled';
  left = rightStart + (room - length) / 2;
  kind.box = [left, start + (band - h(kind)) / 2, w(kind), h(kind)];
  left = end(kind) + between;
  for (const [i, mate] of mates.entries()) {
    mate.box = [left, start + (band - h(mate)) / 2, w(mate), h(mate)];
    showItem(mate, partners[i]!);
    if (!mate.picture || itemOf(mate.picture) !== partners[i]) return null;
    left = end(mate) + between;
  }
  evo.box = [left, start, mark, band];
  const name = block(f, { name: row.name + ' name', name_id: card.item }, title, room);
  if (!name || name.lines! > 2) return null;
  name.box![0] = rightStart; name.box![1] = start + band + clear;
  rank.box = [rightStart + (room - w(rank)) / 2, foot(name) + clear, w(rank), h(rank)];
  const bottom = Math.max(foot(rank), start + h(well));
  const top = start + (bottom - start - h(well)) / 2;
  art.box = [pad + x(art) - x(well), top + y(art) - y(well), w(art), h(art)];
  well.box = [pad, top, w(well), h(well)];
  const base = [...tags, kind, well, art, ...mates, evo, name, rank];
  let next = bottom + clear;
  const rows: E[] = [];
  for (const line of [...offer.body, offer.partner]) {
    const usual = block(f, label(line), line === offer.partner ? partner : body, inner);
    if (!usual) return null;
    const e = (replacement || paired) && line === offer.body[0] ? twoLineDescription(f, row, line, body, usual, pad) : usual;
    // Retain the filed readable capacity for unresolved replacements.
    const limit = replacement && line !== offer.partner ? body.lines ?? 2 : 2;
    if (e.lines! > limit) return null;
    // The composer centres comparison labels by capitals. Reserve the
    // tag gap too, so the resulting rectangles still clear one another.
    if (paired && rows.length) next += gap;
    e.box![0] = (w(row) - w(e)) / 2; e.box![1] = next;
    // Preserve existing redraw baselines. A new paired layout starts
    // its comparison just below the actual two-line description.
    rows.push(e); next = next + h(paired ? e : usual) + clear;
  }
  if (next - clear + pad > h(row)) return null;
  if (replacement || paired) clearRank(f, row, name, rank, rows[0]!);
  return { tags, normal: [...base, rows[0]!], compare: [...base, ...rows] };
}

// Reflow the real carried sheet. The element pill can stand beside New.
// Never put the stage word beside or below its name (text plan, line 981).
function sheet(f: File, source: E, box: Rect, title: E, body: E, tool: boolean, spent: boolean, paired: boolean) {
  const pad = kitInset(source, f), room = box.width - 2 * pad;
  const cells = children(structuredClone(source));
  let reason: E | undefined;
  if (tool) {
    const key = 'menu.remap.' + source.name.slice('detail tool '.length);
    if (!hasWords(key) || !cells[0]?.text_key?.startsWith('run.card.help_')) return null;
    if (spent) {
      // The kit puts the real reason beside the name, after the help.
      if (cells[0].text_key !== 'run.card.help_reroll' || cells[1]?.text_key !== REASON.used('reroll')) return null;
      reason = cells.splice(1, 1)[0];
    }
    if (cells.length === 1) cells.push({ ...cells[0], name: source.name + ' name', text_key: key });
    if (cells.length !== 2 || cells[1]!.text_key !== key) return null;
  }
  const placed: E[] = [];
  let cursor = 0;
  for (const [i, c] of cells.entries()) {
    if (!c.box) return null;
    if (c.text_key?.startsWith('card.element.')) {
      const rank = placed.at(-1);
      if (!rank || (rank.text_key !== 'run.card.rank_new' && rank.text_key !== 'run.card.rank_change') || !one(c, f)) return null;
      const wide = Math.ceil(span(rank, f)), together = wide + gap + w(c);
      if (together > room || h(c) < h(rank)) return null;
      const left = (box.width - together) / 2;
      c.box = [left + wide + gap, y(rank), w(c), h(c)];
      rank.box = [left, y(c) + (h(c) - h(rank)) / 2, wide, h(rank)];
      cursor = foot(c) + clear; placed.push(c);
    } else if (!saidBy(c)) {
      if (!c.fill || !c.name.endsWith(' stage rule')) return null;
      c.box = [pad, cursor, room, h(c)];
      placed.push(c); cursor = foot(c) + clear;
    } else {
      const type = tool ? { ...c, line_height: body.line_height } : i === 0 ? title : c;
      const e = block(f, c, type, room);
      if (!e) return null;
      if (paired && (placed.at(-1)?.lines ?? 1) > 1) cursor += gap;
      e.box![0] = pad; e.box![1] = cursor;
      placed.push(e); cursor = foot(e) + clear;
    }
  }
  if (!placed.length) return null;
  if (reason) {
    const name = placed.at(-1)!;
    const width = Math.ceil(span(reason, f));
    const why = block(f, reason, name, width);
    if (!why || why.lines !== 1 || h(why) !== h(name) || span(name, f) + gap + width > room) return null;
    name.box![2] = room - gap - width;
    why.box = [end(name) + gap, y(name), width, h(name)];
    placed.push(why);
  }
  const over = inkAir(placed[0]!, f).over, under = inkAir(placed.at(-1)!, f).under;
  const required = cursor - clear - over - under + 2 * pad;
  if (!(required > 0 && required <= box.height)) return null;
  const tall = tool ? required : box.height;
  for (const e of placed) e.box![1] = y(e) + (tall - required) / 2 + pad - over;
  return { ...source, box: [box.x, box.y + box.height - tall, box.width, tall], children: placed };
}

// O2750: at base Text the binder hides the whole build panel under
// lesson one. Verify that exact decision, not merely the absence of slots.
function coveredStrip(source: File, roots: E[], upper: E) {
  const panels = (list: E[]) => list.filter(e => e.name === 'build strip panel');
  const original = panels(source.elements), boundPanels = panels(roots);
  const panel = original[0], hidden = boundPanels[0];
  if (original.length !== 1 || boundPanels.length !== 1 || !panel?.box || !hidden?.hidden
      || !visible(panel) || panel.part !== 'panel.frame' || hidden.part !== panel.part
      || !same(panel.box, hidden.box) || !meets(rect(panel), rect(upper))) return false;
  const strip = panel.children?.[0], boundStrip = hidden.children?.[0];
  if (panel.children?.length !== 1 || hidden.children?.length !== 1 || !strip?.box || !boundStrip
      || strip.name !== 'build strip' || boundStrip.name !== strip.name || !visible(strip)
      || !same(strip.box, boundStrip.box) || underLesson(source.elements, [upper], strip) !== panel) return false;
  const places = (row: E) => children(row).filter(e => /^build strip slot \d+,/.test(e.name));
  const before = places(strip), after = places(boundStrip);
  return before.length === settingNumbers('slot_counts').reduce((n, v) => n + v, 0)
    && after.length === before.length && before.every((e, i) => {
      const prefix = 'build strip slot ' + (i + 1) + ',';
      return e.part === 'slot' && e.name.startsWith(prefix) && !!e.box && w(e) > 0 && h(e) > 0
        && after[i]!.name.startsWith(prefix) && same(e.box, after[i]!.box);
    });
}

// The ordinary file binds the portraits in recipe order. Require the
// original deal, two single recipes, then a relic with two distinct mates.
// Native opening only. A partner portrait must not be mistaken for
// another offered weapon when we identify the submitted departure.
function pairedDeal(core: Core, cards: PaidCard[]) {
  return core.store.textSizePct() === 125 && partners(core, cards);
}
function partners(core: Core, cards: PaidCard[]) {
  const [a, b, relic] = cards;
  if (core.window().deviceScale !== 1 || core.layout().scale !== 1
      || cards.length !== 3 || a?.kind !== 'weapon' || b?.kind !== 'weapon' || relic?.kind !== 'relic'
      || cards.some(c => c.held || !c.isNew || c.rank !== FIRST || !c.item)) return false;
  const partners = partnerItems(relic.kind, relic.item);
  return partners.length === 2 && partners[0] !== partners[1] && !partners.some(id => id === a.item || id === b.item)
    && [a, b].every(c => partnerItems(c.kind, c.item).length === 1);
}

// A single recipe needs no paired layout. Its one named weapon is
// evidence for the departure, never the picture that should move.
function singleRecipeMate(core: Core, cards: PaidCard[]) {
  const [a, b, relic] = cards;
  if (core.store.textSizePct() !== 125 || core.window().deviceScale !== 1 || core.layout().scale !== 1
      || core.options().reduceMotion || cards.length !== 3 || a?.kind !== 'weapon' || b?.kind !== 'weapon'
      || relic?.kind !== 'relic' || new Set(cards.map(c => c.item)).size !== cards.length
      || cards.some(c => c.held || !c.isNew || c.rank !== FIRST || !c.item)) return null;
  const mates = partnerItems(relic.kind, relic.item);
  if (mates.length !== 1 || mates[0] === a.item || mates[0] === b.item) return null;
  for (const weapon of [a, b]) {
    const recipe = partnerItems(weapon.kind, weapon.item);
    if (recipe.length !== 1 || recipe[0] === relic.item) return null;
  }
  return mates[0]!;
}

function fit(ordinary: File, draw: Draw, projecting = false, entering: false | 'standard' | 'calmDense' | 'fullDense' = false, paid?: Redraw) {
  const { core, room, facts, view, flashing, state } = draw;
  const hand = state?.run.overlay, source = room.file, lay = core.layout(), m = facts.handMoment;
  const screen = core.screen(), pct = core.store.textSizePct();
  const due = state && firstHandLesson(state, facts);
  const moving = !!paid && (m?.name === 'swap' || m?.name === 'settle');
  if (!state || state !== core.state() || facts !== core.ui() || hand?.kind !== 'hand'
      || hand.handNo !== FIRST || hand.op !== (paid ? FIRST + 1 : FIRST) || hand.cards.length !== 3 || hand.banishAsk !== null
      || (!entering && !moving && state.run.gateTick < hand.inputFrom && !(paid?.resumed && paid.guard === hand.inputFrom))
      || state.run.frozen || state.run.pause !== null || state.run.end !== null
      || core.view() !== view || core.flashing() !== flashing || !core.window().touch || core.fixed()
      || core.halted() || core.holding() || core.asking() || core.refused() !== null || core.formRefused() !== null
      || core.review !== null || core.fading() !== null || core.banner() !== null || facts.controllerLost
      || facts.handMode !== 'pick' || facts.handFocus != null || facts.handOpen != null || facts.lesson?.device !== 'touch'
      || (facts.handChain != null && (facts.handChain.to !== FIRST || facts.handChain.from !== FIRST))
      || !m || m.chosen !== null || m.parts.cards.length !== hand.cards.length
      || (!moving && (m.name !== (entering ? 'entrance' : 'rest') || m.before !== null || m.by !== null || m.parts.swap !== null))
      || (!entering && !moving && (m.step !== null || m.steps !== null || m.parts.tools !== 1))
      || m.parts.cards.some(c => (!entering && (c.light !== 1 || c.rise !== 1)) || c.fall !== 0 || c.pulse !== null)
      || due?.moment !== HAND_MOMENTS.first || !same(due.keys, [FIRST_CARD, CARD_TOOLS])
      || screen.id !== HAND_STANDARD.id || screen.moment !== HAND_STANDARD.moment || lay.family !== family
      || (projecting ? !centredTablet({ layout: lay, window: core.window() })
          && !(core.window().deviceScale === ref.pxPerPt && lay.scale < 1
            && lay.block.width === lay.safe.width && lay.block.height === lay.safe.height)
        : lay.scale !== 1 || lay.pxPerUnit !== core.window().deviceScale || lay.widthPx !== ref.width * lay.pxPerUnit
          || lay.heightPx !== ref.height * lay.pxPerUnit || !same(blockRect(lay, safe), lay.safe))
      || !textScales().slice(0, 2).includes(source.text_scale) || pctOf(source.text_scale) !== pct
      || source !== loadedLayout(screen.id, screen.moment, family, pct) || ordinary === source
      || ordinary.elements === source.elements || 'lessonLane' in source) return null;
  const teacher = loadedLayout(screens[0], due.moment, family, pct);
  const base = loadedLayout(screens[0], due.moment, family, handRoomPct());
  if (!teacher || !base || teacher.text_scale !== source.text_scale || pctOf(base.text_scale) !== handRoomPct()
      || [teacher, base].some(f => f.shape !== family || f.screen_id !== screens[0])) return null;
  let missing = false;
  const sibling = (name: string) => {
    const file = loadedLayout(screen.id, name, family, pct);
    if (file && file === room.sibling(name)) return file;
    missing = true; return null;
  };
  if (sibling(screen.moment) !== source) return null;
  // Measure before the stagger hides later cards. No replacement moment
  // enters the core, the carried-page comparison or the receipt.
  // At the last locked step the rules' guard can already be open. A
  // frameless dense bind can then choose its own two-plate still. Measure
  // the actual, fully lit calm frame instead; its faces are already home.
  const calmDense = entering === 'calmDense';
  const measureStill = moving || (entering && !(calmDense && m.parts.tools === 1));
  // The moving deal is never fully lit before rest. Measure the home
  // boxes on a copy that still identifies an entrance: a null moment
  // would select the driven two-lesson layout as soon as inputFrom passes.
  // Only the live moment below supplies motion, opacity and the receipt.
  const measured = entering === 'fullDense' ? {
    ...m,
    parts: { ...m.parts, tools: 1, cards: m.parts.cards.map(c => ({ ...c, light: 1, rise: 1 })) },
    stage: { ...m.stage, words: { light: 1, fall: 1, scale: 1 } },
  } : measureStill ? null : m;
  const restFacts = { ...facts, handDetail: null, handMoment: measured };
  const rest = bound(screen.id, source, state, restFacts, true, sibling, view, flashing);
  const pair = platesOf(structuredClone(teacher.elements)), old = platesOf(rest.elements);
  const owed = handRoom(base);
  if (missing || !owed || pair.length !== 2 || old.length !== 1 || !same(old[0]!.plate, pair[0]!.plate)
      || pair.some(({ plate, lines }, i) => !visible(plate) || plate.pin || !inside(rect(plate), safe)
        || lines.length !== 1 || lines[0]!.text_key !== due.keys[i] || lines[0]!.depth !== undefined
        || !visible(lines[0]!) || needOf(lines[0]!, source)?.lines !== 1 || !one(lines[0]!, source))) return null;
  const upper = pair[0]!.plate, lower = pair[1]!.plate, hint = pair[0]!.lines[0]!;
  const roots = structuredClone(rest.elements), cards = handCards(roots);
  const tools = roots.filter(e => visible(e) && e.kind === 'tool');
  const offers = captureHandFaces(state);
  const paired = !paid && !projecting && pairedDeal(core, hand.cards);
  const powers = toolTold(state, hand);
  if (cards.length !== offers.length || tools.length !== inputs.tools.order.length || tools.some((tool, i) => {
    const id = inputs.tools.order[i]! as keyof ToolTold;
    const count = children(tool).find(e => e.part?.startsWith('badge.count'));
    const spent = paid && id === 'reroll';
    return tool.name !== 'tool ' + id || !count || !one(count, source)
      || (spent ? powers[id] !== 'used' || !tool.off || saidBy(count) !== String(state.charges.reroll)
        : REASON[powers[id]](id) !== null)
      || children(tool).some(e => e.part?.startsWith('key.')) || h(tool) !== h(tools[0]!);
  })) return null;
  const heading = handHeading(roots)[0], xp = roots.find(e => e.part === 'bar.xp.track');
  const pause = roots.find(e => e.role === 'pause'), health = roots.find(e => e.name === 'health bar');
  const gold = roots.find(e => e.name === 'gold plate');
  const slots = roots.filter(e => visible(e) && /^(weapon|relic) slot /.test(e.name));
  if (!heading || !xp || !pause || !health || !gold || !one(heading, source)) return null;
  if (pct === handRoomPct() ? slots.length !== 0 || !coveredStrip(source, roots, upper) : !slots.length) return null;
  const caps = capsOf(sizeAt(heading, source), styles.styles.title.weight);
  const ink = capsOf(sizeAt(hint, source), styles.styles.small_bold.weight);
  if (!caps || !ink) return null;
  const titleTop = foot(xp) + inputs.heading.clear_pt;
  const margin = titleTop + (h(heading) - caps) / 2;
  const count = ref.height - margin - h(tools[0]!);
  if (margin < lay.insetsPx.bottom / lay.pxPerUnit + rule.inset_plus_pt || ref.height - margin + space > safe.y + safe.height) return null;
  const top = foot(upper) + owed, bottom = y(lower) - space;
  const air = count - bottom, pillFoot = y(upper) + y(hint) + (h(hint) - ink) / 2 - air;
  if (air < space || top < Math.max(foot(xp), ...slots.map(foot)) + clear) return null;
  const pill: E = { name: 'head pill', part: 'pill.dark', style: 'number', size: picks.pill_letters_pt,
    scales: true, text_key: 'run.hud.level', vars: { run_level: state.xp.level } };
  const width = Math.ceil(span(pill, source)) + 2 * picks.pill_pad_pt * source.text_scale;
  const tall = sizeAt(pill, source) + 2 * picks.shade_pad_pt[1]!;
  pill.box = [middle - width / 2, pillFoot - tall, width, tall];
  const originalY = y(heading);
  heading.box = [middle - w(heading) / 2, titleTop, w(heading), h(heading)];
  const shadeWidth = Math.min(inputs.heading.plate_max_pt, w(heading) + 2 * picks.plate_pad_pt[0]!);
  const shade: E = { name: 'head plate', fill: picks.plate_fill, radius: picks.plate_radius_pt,
    box: [middle - shadeWidth / 2, titleTop, shadeWidth, h(heading)] };
  if (!(width <= shadeWidth && y(pill) >= foot(heading) + clear && foot(pill) + clear <= y(upper)
      && x(shade) >= end(health) + clear && end(shade) + clear <= x(gold))) return null;
  for (const e of roots) if (e.depth === HAND_DEPTHS.rest || e.depth === HAND_DEPTHS.strike) {
    e.box = [x(heading), titleTop + y(e) - originalY, w(e), h(e)];
  }

  // Keep the ordinary spacing within each pair. When the second caption
  // reaches this row, put the pairs in the two actual side bays. Include
  // the payout's overhang, not just the four drawn circles.
  const split = count < foot(lower) + space;
  for (const [i, t] of tools.entries()) {
    const step = w(t) + inputs.tools.rows.ipad.tool_gap_pt;
    const left = i < tools.length / 2;
    const at = !split ? x(t) : left ? x(lower) - space - w(t) - (1 - i) * step
      : end(lower) + space + (i - 2) * step;
    t.box = [at, count, w(t), h(t)];
    const edge = Math.min(at, ...children(t).map(c => at + x(c)));
    const limit = Math.max(end(t), ...children(t).map(c => at + end(c)));
    if (edge < safe.x + space || limit > right - space || count < bottom + space) return null;
  }
  const sample = children(handCards(base.elements)[0]!);
  const title = sample.find(e => e.name_id), body = sample.find(e => e.name.endsWith(' description'));
  const partner = children(handCards(source.elements)[0]!).find(e => e.text_key?.startsWith('run.card.partner_'));
  if (!title || !body || !partner || !body.box) return null;
  // Same pitch at both Text sizes: restore the two primary columns' full
  // stat width inside the measured band; assign the residual to the relic.
  const gutter = Math.max(space, x(cards[1]!) - end(cards[0]!));
  const full = Math.ceil(w(body) + 2 * kitInset(cards[0]!, source));
  const widths = [full, full, safe.width - 2 * (space + full + gutter)];
  let left = safe.x + space;
  const asks: NonNullable<HandDetail>[] = [...cards.map((_, card) => ({ card })), ...tools.map(t => ({ tool: t.name }))];
  const active = facts.handDetail;
  const pressed = asks.findIndex(ask => same(ask, active));
  if (active && pressed < 0) return null;
  const toolsTop = foot(pause) + clear, toolsLeft = Math.max(end(shade), end(pill)) + clear;
  const bay = { x: toolsLeft, y: toolsTop, width: right - clear - toolsLeft, height: y(upper) - clear - toolsTop };
  let activeSheet: E | undefined, carriedSheet: E | undefined;
  for (const [i, ask] of asks.entries()) {
    const raw = handDetail([...rest.elements], { file: rest, state }, ask);
    if (!raw || raw.role !== 'read') return null;
    const card = cards[i];
    let box = bay;
    if (card) {
      const tag = children(card).find(e => e.name.startsWith('badge '));
      if (!tag || widths[i]! < floors.finger_pt) return null;
      const rise = h(tag) / 2;
      box = { x: left, y: top, width: widths[i]!, height: bottom - top };
      card.box = [left, top + rise, box.width, box.height - rise];
      const made = face(source, card, offers[i]!, title, body, partner, !!paid, paired);
      if (!made) return null;
      card.children = i === pressed ? made.tags : active ? made.compare : made.normal;
      left += box.width + gutter;
    }
    const made = sheet(source, raw, box, title, body, !card, !!paid && 'tool' in ask && ask.tool === 'tool reroll',
      paired && !!card);
    if (!made) return null;
    if (i === pressed) { activeSheet = made; carriedSheet = raw; }
  }
  // The live ordinary page can already contain equipment in place of
  // the hidden strip. Verify that presenter, but fit from the stock form.
  const carried = projecting || entering || moving ? bound(screen.id, source, state, facts, true, sibling, view, flashing,
    'presenter', true, () => {}) : carriedSheet ? { ...rest, elements: [...rest.elements, carriedSheet] } : rest;
  if (missing || !same(ordinary, carried)) return null;
  const firstPlate = platesOf(roots)[0]!.plate;
  if (calmDense) {
    // Show the measured tools line without offering it to carriedCredit.
    // Only the fresh rest submission can earn the pair. The teacher was
    // cloned above; keep its own type, plate and localized wording.
    const preview = pair[1]!.lines[0]!;
    preview.text = words(CARD_TOOLS);
    delete preview.text_key;
  }
  const elements = roots.flatMap(e => {
    // Entry has not earned the lower lesson yet. A paid swap redraws
    // the same open hand: its submitted pair stays while the faces fade.
    if (e === firstPlate) return entering && !calmDense ? [upper] : [upper, lower];
    if (e.depth === HAND_DEPTHS.rest) return [shade, e];
    if (e.depth === HAND_DEPTHS.overWords) return [e, pill];
    if (e.name.startsWith('title banner ') && e !== heading) return [];
    return [e];
  });
  if (!elements.includes(shade) || !elements.includes(pill)) return null;
  if (activeSheet) elements.push(activeSheet);
  if (paid && moving) {
    // H4 fades the actual outgoing cards, not the already-replaced hand.
    // Keep the live bind's new tool charges.
    const outgoing = m.name === 'swap' && !laysNew(m.parts);
    let hosts = elements;
    if (outgoing && paid.native) {
      // The taller Aisle rows still occupy the lower lesson's new bay.
      // Keep the original two plates and tool positions until H4 changes
      // deals. Use this frame's charged tools, heading and HUD.
      hosts = structuredClone(rest.elements);
      const anchor = rest.elements.indexOf(old[0]!.plate);
      if (anchor < 0) return null;
      hosts.splice(anchor, 1, ...structuredClone(paid.native));
    }
    if (outgoing) {
      const rows = handCards(hosts);
      hosts = hosts.map(e => {
        const i = rows.indexOf(e);
        return i < 0 ? e : structuredClone(paid.rows[i]!);
      });
    }
    const posed = boundHandFrame(hosts, m, { steady: flashing !== 'on' });
    if (paid.native && m.name === 'swap' && m.step !== null && m.steps !== null) {
      // An odd-length H4 has no zero sample. The two sets of captions
      // cannot share a flight corridor. Fade the moving hosts through
      // zero at the first new sample without hiding or retiming controls.
      const change = Math.ceil(m.steps / 2);
      const light = outgoing ? 1 - m.step / change : (m.step - change) / (m.steps - change);
      if (!(light >= 0 && light <= 1)) return null;
      const moved = new Set([...handTools(posed), ...handHeading(posed), ...platesOf(posed).map(p => p.plate)]);
      for (const e of posed) if (moved.has(e) || e.name.startsWith('title banner ') || e.name === 'head plate' || e.name === 'head pill')
        e.opacity = (e.opacity ?? 1) * light;
    }
    return { ...ordinary, elements: posed };
  }
  if (entering) {
    // Keep the live field dim, ring and clock fade. The cards are peers
    // across a single row: only the title needs constrained travel.
    const cut = ordinary.elements.findIndex(e => e.name === 'title banner plate');
    if (cut < 0) return null;
    const body = elements.slice(elements.indexOf(shade));
    const travel = entranceTravel(elements, heading, [], foot(xp), right, safe.y + safe.height, capsOf);
    const strike = body.find(e => e.depth === HAND_DEPTHS.strike);
    const behind = body.find(e => e.depth === HAND_DEPTHS.behindWords);
    if (!travel || !strike || !behind) return null;
    strike.box = [x(heading), titleTop - travel.drop, w(heading), h(heading)];
    behind.box = travel.peak;
    const posed = boundHandFrame(body, m, { steady: core.options().reduceMotion, travel });
    const light = m.stage.words?.light ?? 0;
    if (!light) shade.hidden = pill.hidden = true;
    else {
      const word = posed[body.indexOf(heading)]!;
      const zoom = w(word) / w(heading), span = shadeWidth * zoom;
      shade.box = [middle - span / 2, y(word), span, h(word)];
      shade.opacity = pill.opacity = light;
      // Roll the single figure inside the stationary destination pill.
      const roll = m.parts.roll, old = roll < .5;
      if (old) pill.vars = { run_level: hand.level - 1 };
      if (roll > 0 && roll < 1) {
        const size = sizeAt(pill, source), air = tall - size;
        const offset = (old ? -roll : 1 - roll) * air;
        const label: E = { name: 'head level', style: pill.style, size: pill.size, scales: pill.scales,
          text_key: pill.text_key, vars: pill.vars, box: [0, air / 2 + offset, width, size] };
        delete pill.text_key;
        delete pill.vars;
        pill.children = [label];
      }
    }
    return { ...ordinary, elements: [...ordinary.elements.slice(0, cut), ...posed] };
  }
  return { ...ordinary, elements };
}

function nativeTablet(d: Draw) {
  return !d.core.options().reduceMotion && nativeGeometry(d);
}

function nativeGeometry(d: Draw) {
  const { core, room } = d;
  if (core.store.textSizePct() !== handRoomPct()) return false;
  const l = core.layout(), win = core.window();
  return win.touch
    && win.deviceScale === 1 && l.family === family && l.scale === 1 && l.pxPerUnit === 1
    && l.widthPx === ref.width && l.heightPx === ref.height && same(blockRect(l, safe), l.safe)
    && room.file === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, handRoomPct())
    && room.sibling(HAND_STANDARD.moment) === room.file;
}

// No Tracery reflow here. Cove owns the two upper plates. They can
// travel as unmarked copies only after a visible Aisle submission.
function nativeRows(ordinary: File, d: Draw, pair?: E[], aisle?: File) {
  const { core, state, facts, room, view, flashing } = d, m = facts.handMoment, h = state?.run.overlay;
  if (!state || state !== core.state() || facts !== core.ui() || h?.kind !== 'hand'
      || h.handNo !== FIRST || h.op !== (pair ? 2 : FIRST) || h.banishAsk !== null
      || bossStands(state) || (facts.handChain && (facts.handChain.from !== FIRST || facts.handChain.to !== FIRST))
      || state.run.pause || state.run.frozen || state.run.end || state.build.banished.length || state.xp.handQueue.length
      || core.review || core.refused() || core.formRefused() || core.banner() || core.fading() || core.asking()
      || core.fixed() || core.halted() || core.holding() || view !== core.view() || flashing !== core.flashing()
      || core.screen().id !== HAND_STANDARD.id || core.screen().moment !== HAND_STANDARD.moment
      || facts.lesson?.device !== 'touch' || facts.handMode !== 'pick' || facts.handOpen != null || facts.controllerLost
      || facts.handFocus || (!aisle && facts.handDetail) || !m || m.parts.cards.length !== h.cards.length
      || !same(firstHandLesson(state, facts)?.keys, [FIRST_CARD, CARD_TOOLS])
      || !same(ordinary, bound(HAND_STANDARD.id, room.file, state, facts, true, room.sibling, view, flashing,
        'presenter', true, () => {}))) return null;
  const base = aisle ?? ordinary;
  const old = platesOf(base.elements).map(p => p.plate);
  if (aisle ? !same(old, pair) : old.length !== Number(!m.before || laysNew(m.parts))) return null;
  const required = pair ? [FIRST_CARD, CARD_TOOLS] : [FIRST_CARD];
  const flight = base.elements.filter(e => e.name.endsWith(' in flight'));
  if (flight.length !== Number(m.parts.flight !== null) || m.parts.slotLit) return null;
  // The exact live bind above owns the old panel and its single cue.
  // Leave the scheduled faces, title, tools and pinned field untouched.
  const roots = base.elements.filter(e => (!pair || aisle || !old.includes(e)) && !flight.includes(e));
  const panel = roots.find(e => e.name === 'build strip panel');
  if (!panel || panel.part !== 'panel.frame' || !!panel.hidden !== !!old.length) return null;
  const elements = roots.map(e => e === panel ? { ...e, hidden: true } : e);
  if (pair && !aisle) elements.push(...structuredClone(pair));
  const selected = { ...base, elements };
  const laid = replaceCovered(selected, d, required);
  return laid === selected ? null : laid;
}

// The rack belongs to the ride, not to a card's recipe. Only extend the
// painting on a fixed native window; never extend a paid or input receipt.
function fixedEntrance(d: Draw) {
  const { core, room } = d, win = core.window(), lay = core.layout(), k = win.deviceScale;
  const { top, right, bottom, left } = win.insets;
  return core.store.textSizePct() === handRoomPct()
    && !core.windowPending() && core.turnsLaid() === 0 && win.touch && (k === 1 || k === ref.pxPerPt)
    && top === 0 && right === 0 && bottom === 0 && left === 0
    && win.width === ref.width * k && win.height === ref.height * k
    && lay.family === family && lay.scale === 1 && lay.pxPerUnit === k
    && same(lay, layoutWindow(win)) && same(blockRect(lay, safe), lay.safe)
    && room.file === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, handRoomPct())
    && room.sibling(HAND_STANDARD.moment) === room.file;
}

// Display only. The app still owns a single, uninterrupted steering
// contact. Never promote its mixed command to an idle finger or landing.
export function traceryRide(ordinary: File, draw: Draw, rider: number) {
  const { core, state, facts } = draw, m = facts.handMoment, hand = state?.run.overlay;
  const input = draw.command(), touch = input.touch, proof = touch && contacts.get(touch);
  if (!touch || touch.pointer !== rider || touch.on !== null || touch.targets !== null
      || proof?.core !== core || proof.ride !== facts || proof.down || proof.stamp !== JSON.stringify(touch)
      || !input.mixed || input.rest || input.lastDevice !== 'pointer' || !input.fingerLast || input.taps.other(NaN)
      || draw.field || draw.caption || latest.has(facts) || core.handSubmittedPair()
      || !state || hand?.kind !== 'hand' || hand.handNo !== FIRST || hand.op !== FIRST
      || !facts.lesson || facts.handLessonBefore || facts.handDetail || state.build.banished.length
      || state.xp.handQueue.length || state.xp.handsShown !== hand.handNo || state.xp.level !== hand.level
      || hand.cards.length !== settingNumber('hand_size') || bossStands(state)
      || hand.cards.some(c => c.held || !c.item || !c.isNew || c.rank !== FIRST || c.item === state.meta.start.loan)
      || !fixedEntrance(draw) || core.window().deviceScale !== ref.pxPerPt || core.options().reduceMotion
      || !m || m.parts.flight !== null || m.parts.slotLit || (m.name !== 'entrance' && m.name !== 'rest')) return null;
  const live = LiveLesson.geometry(facts.lesson, state, facts), entering = m.name === 'entrance';
  if (!live || live.layout !== core.layout() || live.window !== core.window() || live.textPct !== handRoomPct()
      || (entering && (m.step === null || m.steps === null || m.step < 0 || m.step >= m.steps))) return null;
  const deal = fit(ordinary, draw, false, entering ? 'fullDense' : false);
  if (!deal) return null;
  const shown = replaceCovered(deal, draw, entering ? [FIRST_CARD] : [FIRST_CARD, CARD_TOOLS]);
  return shown !== deal && (entering || clearTargets(draw, shown, picture(draw, shown))) ? shown : null;
}

// Eligibility is the first resting fit's, with the witnessed pre-hand
// contact still idle. The moment, not inputFrom alone, owns the lock.
export function traceryEntrance(ordinary: File, draw: Draw) {
  const { core, state, facts } = draw, m = facts.handMoment, hand = state?.run.overlay;
  if (!state || hand?.kind !== 'hand' || !facts.lesson || m?.name !== 'entrance'
      || m.step === null || m.steps === null || m.step < 0 || m.step >= m.steps
      || m.parts.flight !== null || m.parts.slotLit || facts.handLessonBefore || facts.handDetail
      || draw.field || draw.caption || state.build.banished.length || state.xp.handQueue.length
      || state.xp.handsShown !== hand.handNo || state.xp.level !== hand.level || core.handSubmittedPair()
      || hand.cards.some(c => c.held || !c.item || !c.isNew || c.item === state.meta.start.loan)) return null;
  const live = LiveLesson.geometry(facts.lesson, state, facts), input = draw.command();
  const native = nativeTablet(draw) && partners(core, hand.cards);
  const fixed = !native && fixedEntrance(draw) && hand.cards.length === settingNumber('hand_size')
    && hand.cards.every(c => c.rank === FIRST) && m.before === null && m.by === null && m.chosen === null && m.parts.swap === null;
  const rowsOnly = fixed && !core.options().reduceMotion;
  const calmDense = fixed && core.options().reduceMotion && core.window().deviceScale === ref.pxPerPt
    && !bossStands(state);
  if (!live || live.layout !== core.layout() || live.window !== core.window()
      || live.textPct !== (native || rowsOnly || calmDense ? handRoomPct() : 125)
      || (!rowsOnly && !calmDense && live.window.deviceScale !== 1)
      || !idle(input) || input.touch?.on !== null || !continuity(draw, input)) return null;
  // The quiet entrance shares one fade. Require the actual resting
  // positions and heading, never turn a moving deal into a still.
  if (core.options().reduceMotion) {
    const words = m.stage.words, light = words?.light ?? 0;
    if ((words && (words.fall !== 1 || words.scale !== 1)) || m.parts.roll !== 1
        || m.parts.tools !== light || m.parts.cards.some(c => c.rise !== 1 || c.light !== light)) return null;
  }
  // Keep the full-motion single cue and locked input. Only replace the
  // rack-only path if both the destination faces and the live HUD fit.
  if (rowsOnly && live.window.deviceScale === ref.pxPerPt && !bossStands(state)) {
    const deal = fit(ordinary, draw, false, 'fullDense');
    if (deal) {
      const shown = replaceCovered(deal, draw, [FIRST_CARD]);
      if (shown !== deal) return { ordinary: shown, idleTouch: null };
    }
  }
  const laid = native || rowsOnly ? nativeRows(ordinary, draw)
    : fit(ordinary, draw, false, calmDense ? 'calmDense' : 'standard');
  if (!laid) return null;
  if (calmDense) {
    const shown = replaceCovered(laid, draw, [FIRST_CARD, CARD_TOOLS]);
    if (shown === laid) return null;
    return { ordinary: shown, idleTouch: input.touch };
  }
  return { ordinary: laid, idleTouch: rowsOnly ? null : input.touch };
}

// A sealed refresh alone owns no departure. Keep the settled card
// anchors and a private copy of the painted body, never its page or draw.
function weaponRest(laid: File, d: Draw, page: Composed, paid?: Redraw) {
  const { core, state, facts, room } = d, hand = state?.run.overlay, layout = core.layout();
  if (!state || hand?.kind !== 'hand' || hand.handNo !== FIRST || hand.op !== (paid ? FIRST + 1 : FIRST) || hand.banishAsk !== null
      || (paid?.tablet ? !nativeTablet(d) : core.store.textSizePct() !== 125)
      || !core.handSubmittedPair() || state.xp.handQueue.length
      || facts.handMoment?.name !== 'rest' || facts.handDetail || facts.handFocus || facts.handOpen != null
      || facts.lesson?.device !== 'touch' || d.command().rest || d.field || d.caption) return;
  const cards = hand.cards.slice(), rows = handCards(laid.elements);
  const paired = !paid && pairedDeal(core, cards);
  const single = paid || paired ? null : singleRecipeMate(core, cards);
  const pictures = cards.map((card, i) => {
    if (paid?.tablet && ((!paid.trio && i !== 0) || card.kind !== 'weapon' || !card.isNew)) return;
    const row = rows[i];
    const relic = card.kind === 'relic' && (!!paid || paired || !!single);
    const held = relic ? state.build.relics : state.build.weapons;
    if (!row?.box || row.pin || row.name !== 'card ' + card.item || (card.kind !== 'weapon' && !relic) || !card.item
        || card.held || (card.isNew ? card.rank !== 1 || held.some(s => s.item === card.item)
          : !paid || !upgrade(state, card))) return;
    const art = children(row).find(e => e.name.endsWith(' art'));
    if (!art?.picture || !art.box || art.pin || itemOf(art.picture) !== card.item || art.fit !== 'contain') return;
    const address = itemAddress(card.item), unit = layout.pxPerUnit;
    const on = page.controls.find(c => c.id === 'card:' + i && c.name === row.name && c.enabled && !c.unseen);
    const drawn = page.items.filter(k => k.kind !== 'text' && k.art?.address === address && k.art.fit === 'contain'
      && k.alpha === 1 && (!k.clip || inside(k.rect, k.clip)));
    if (!on) return;
    // A relic can also appear as another card's evolution mate. Account
    // for those exact fitted pictures, never launch from the first match.
    const at = (parent: E, child: E, b: Rect) => child.box && !child.pin
      && layout.safe.x + (x(parent) + x(child) - safe.x) * unit === b.x
      && layout.safe.y + (y(parent) + y(child) - safe.y) * unit === b.y
      && w(child) * unit === b.width && h(child) * unit === b.height;
    const own = relic || !card.isNew ? drawn.filter(k => at(row, art, k.rect)) : drawn;
    if (own.length !== 1) return;
    if (single && relic) {
      const mates = children(row).filter(e => e.picture && / picture \d+$/.test(e.name));
      const mate = mates[0];
      if (mates.length !== 1 || !mate?.picture || itemOf(mate.picture) !== single
          || page.controls.filter(c => c.id === on.id).length !== 1
          || page.items.filter(k => k.kind !== 'text' && k.art?.address === address && k.alpha > 0).length !== 1
          || !inside(own[0]!.rect, blockRect(layout, rect(row)))
          || !page.items.some(k => k.kind !== 'text' && k.art?.address === itemAddress(single)
            && k.alpha === 1 && at(row, mate, k.rect) && inside(k.rect, on.drawn)
            && (!k.clip || inside(k.rect, k.clip)))) return;
    }
    if (!card.isNew) {
      const slot = occupied(laid, room.file, state, card);
      if (!slot || drawn.length !== 2 || !drawn.some(k => k !== own[0] && at(slot.host, slot.art, k.rect))) return;
    }
    if (relic) {
      const mates = rows.flatMap(r => children(r).filter(e => e.picture && / picture \d+$/.test(e.name)
        && itemOf(e.picture) === card.item).map(e => ({ r, e })));
      if (drawn.length !== mates.length + 1 || mates.some(({ r, e }) =>
        drawn.filter(k => k !== own[0] && at(r, e, k.rect)).length !== 1)) return;
    }
    const box = own[0]!.rect;
    if (!inside(box, layout.safe) || !inside(box, on.drawn)) return;
    const from = [safe.x + (box.x - layout.safe.x) / unit, safe.y + (box.y - layout.safe.y) / unit,
      box.width / unit, box.height / unit];
    return { name: art.name, picture: art.picture, from };
  });
  if (!pictures.some(Boolean)) return;
  const slots = choiceSlots(laid, !!paid || paired);
  const body = core.options().reduceMotion && !paid?.calm && !paired ? null : submittedChoiceBody(laid, paid?.tablet);
  const singleSlots = single && slotStamp(choiceSlots(laid, true));
  return { state, hand, paid, paired, single, singleSlots, cards, pictures, body, layout, source: room.file, turns: core.turnsLaid(),
    win: core.window(), ride: facts, stamp: weaponStamp(core), slots: slotStamp(slots) };
}
const choiceSlots = (file: File, paid: boolean) => file.elements.filter(e =>
  /^weapon slot \d+$/.test(e.name) || (paid && /^relic slot \d+$/.test(e.name)));
const slotStamp = (slots: E[]) => JSON.stringify(slots.map(s => [s.name, s.part, s.pin, s.box, visible(s)]));
function weaponStamp(core: Core, originalGuard?: number) {
  const state = core.state(), ui = core.ui();
  const overlay = state?.run.overlay;
  return JSON.stringify([originalGuard === undefined ? overlay : { ...overlay, inputFrom: originalGuard },
    state?.build, state?.charges, state?.xp,
    core.layout(), ui.handChain, ui.lessonsSeen, core.flashing()]);
}

type WeaponRest = NonNullable<ReturnType<typeof weaponRest>>;
// SCREENS-run:907. Carry both visible lessons, not the submission tokens.
// weaponRest is reached only after the fitted page returned on the surface.
function submittedChoiceBody(laid: File, tablet = false) {
  const head = laid.elements.findIndex(e => e.name === (tablet ? 'title banner plate' : 'head plate'));
  if (head < 0) return null;
  const body = structuredClone(laid.elements.slice(head));
  const pair = platesOf(body), keys = [FIRST_CARD, CARD_TOOLS];
  if (pair.length !== keys.length) return null;
  for (const [i, { plate, lines }] of pair.entries()) {
    const line = lines[0];
    if (!body.includes(plate) || !visible(plate) || !plate.box || lines.length !== 1
        || !line || !visible(line) || line.text_key !== keys[i] || !line.depth) return null;
    delete line.depth;
  }
  return body;
}

// The flying copy shrinks toward the top-left slots. Its right edge
// retreats, so the earliest possible contact with the rim needs the
// most room. The whole vacant slot bounds the eventual inset picture.
function clearFlight(row: E, from: number[], slot: number[], step: number, source: File) {
  const tags = children(row).filter(e => e.box && y(e) < 0 && e.name.startsWith('badge '));
  const first = tags[0], last = tags.at(-1);
  if (!first || !last || !step) return;
  const [left, top, width] = from, [to, up, size] = slot;
  const edge = left + width, retreat = edge - (to + size);
  const reach = top - (y(row) + foot(first) + clear);
  if (retreat < 0 || reach < 0 || top - up <= reach) return;
  const shift = Math.ceil(edge - retreat * reach / (top - up) + clear - (x(row) + x(first)));
  if (shift <= 0 || end(last) + shift > w(row) - Math.ceil(kitInset(row, source))) return;
  // Use the lead-in, then hold through the fade. Move the pills and
  // their words as one on this frame's copy, never the submitted hand.
  const t = Math.min(1, step / ticksOf(settingNumber('level_up_choice_fly_from_s')));
  for (const tag of tags) tag.box![0] += shift * t * t * (3 - 2 * t);
}

// Apply the schedule to the submitted rows, not to the larger ordinary
// cards. The live prefix still owns the dim, XP, returning clock and gear.
// The existing slot proof below owns the only flight and arrival.
function choiceBody(file: File, d: Draw, start: WeaponRest, slot: number[]) {
  const m = d.facts.handMoment;
  const calm = d.core.options().reduceMotion;
  if (!start.body || (calm && !start.paid?.calm && !start.paired) || !m || m.name !== 'choice'
      || m.parts.cards.length !== start.cards.length || d.view !== d.core.view()
      || d.flashing !== d.core.flashing() || !same(file, bound(HAND_STANDARD.id, start.source,
        start.state, d.facts, true, d.room.sibling, d.view, d.flashing, 'presenter'))) return file;
  const cut = file.elements.findIndex(e => e.name === 'title banner plate');
  if (cut < 0) return file;
  const body = structuredClone(start.body), rows = handCards(body);
  const lower = platesOf(body)[1]?.plate;
  if (!lower || rows.length !== start.cards.length) return file;
  if (!calm && m.chosen !== null && m.step !== null) {
    const art = start.pictures[m.chosen];
    if (art) clearFlight(rows[m.chosen]!, art.from, slot, m.step, start.source);
  }
  const posed = boundHandFrame(body, m, { steady: d.flashing !== views.hitFlashMostPerS.order[0], separateFlight: true });
  for (const e of posed) if (e.name === 'head plate' || e.name === 'head pill') e.opacity = m.stage.words?.light ?? 0;
  // The submitted pair stands still. Use only the ordinary quiet fade:
  // no flight clearance, pulse compression or falling-card adjustment.
  if (calm) return { ...file, elements: [...file.elements.slice(0, cut), ...posed] };
  for (const [i, row] of rows.entries()) {
    const at = body.indexOf(row), moved = posed[at], share = m.parts.cards[i]!;
    if (!row.box || !moved?.box) return file;
    if (!visible(moved) || row === moved) continue;
    const room = y(lower) - foot(row) - clear;
    if (!(room > 0)) return file;
    if (share.fall > 0) {
      // Bound the amplitude, not the step: keep the easing and the fade.
      const limit = y(row) + room * share.fall ** 3;
      if (y(moved) > limit) posed[at] = { ...moved, box: [x(moved), limit, w(moved), h(moved)] };
    } else if (share.pulse !== null && x(moved) < x(row)) {
      // A narrower band than the ordinary hand. Compress the pulse smoothly
      // inside its clearance; the contents stay fixed as the frame expands.
      const out = x(row) - x(moved);
      const grow = out * room / (out + room);
      const kids = moved.children?.map(k => k.box ? { ...k,
        box: [x(k) - out + grow, y(k) - out + grow, w(k), h(k)] } : k);
      posed[at] = { ...moved, box: [x(row) - grow, y(row) - grow, w(row) + 2 * grow, h(row) + 2 * grow],
        children: kids };
    }
  }
  return { ...file, elements: [...file.elements.slice(0, cut), ...posed] };
}

// The player retains one before array through Choice. A discarded new
// pointer may clear touch, but cannot retarget that already-proven pick.
const flights = new WeakMap<object, { start: WeaponRest; chosen: number; gate: number; last: number }>();
export function traceryChoice(file: File, d: Draw): File {
  return departure(file, d);
}

export function paidChoice(file: File, d: Draw): File {
  const paid = redraws.get(d.facts);
  if (!paid || !sameRedraw(d, paid)) return file;
  if (!paid.tablet) return departure(file, d, paid);
  if (!paid.native || (!paid.trio && d.facts.handMoment?.chosen !== 0)) return file;
  const rows = nativeRows(file, d, paid.native);
  if (!rows) return file;
  const posed = departure(rows, d, paid);
  return posed === rows ? file : posed;
}

// At native Text the rim is wider than the art bay and both lessons
// are above it. Shrink on the way out to the safe edge, clear the rim,
// then cross below the occupied homes, left of both lessons. Parameterize
// by box travel so the single scheduled ease still owns the whole flight.
function nativeFlight(file: File, d: Draw, start: WeaponRest,
  art: NonNullable<WeaponRest['pictures'][number]>, target: GeneratedHudTarget, first: number, last: number) {
  const m = d.facts.handMoment, hud = topFileOf(start.layout, handRoomPct());
  if (!m || m.step === null || m.chosen === null || !m.before?.[m.chosen]?.isNew
      || m.before[m.chosen].kind !== 'weapon') return null;
  const row = start.body && handCards(start.body)[m.chosen];
  // After the fall the chosen face is the only visible one, regardless
  // of its original column. Follow its submitted identity, not its index.
  const live = handCards(file.elements).find(r => r.name === row?.name);
  if (!hud || !row?.box || !live?.box) return null;
  const t = m.parts.flight;
  if (!Number.isInteger(m.step) || m.steps !== ticksOf(settingNumber('level_up_choice_s'))
      || t !== (m.step < first || m.step >= last ? null : (m.step - first) / (last - first))) return null;
  const home = hud.elements.find(e => e.name === 'weapon slot ' + FIRST);
  const inset = home?.children?.find(e => e.name === home.name + ' art');
  if (!inset?.box || !home?.box || !same(target.about.slice(2), home.box.slice(2))) return null;
  const [left, top] = target.about, to = [left + x(inset), top + y(inset), w(inset), h(inset)];
  const tags = (r: E) => children(r).filter(e => e.box && e.name.startsWith('badge '));
  const rim = tags(row), moved = tags(live);
  const geometry = (host: E, children: E[]) => children.map(e =>
    [e.name, x(host) + x(e), y(host) + y(e), w(e), h(e)]);
  if (!rim.length || !same(geometry(row, rim), geometry(live, moved))) return null;
  const width = w(inset), height = h(inset);
  // A broad ribbon cannot yield another icon's width inside the card.
  // The first sample is still in the art bay; by the first moving one
  // the neighbour has fallen away. Pass outside this rim, not through it.
  const edge = m.chosen === 0 ? safe.x + clear : x(row) - width - clear;
  if (edge < safe.x || (m.chosen !== 0 && first + 1 < ticksOf(settingNumber('level_up_choice_fall_s')))) return null;
  const shift = Math.max(0, edge + width + clear - x(row) - Math.min(...rim.map(x)));
  const below = y(row) + Math.max(...rim.map(foot)) + clear;
  const above = y(row) + Math.min(...rim.map(y)) - clear - height;
  const turn = Math.max(...choiceSlots(file, true).map(foot)) + clear;
  const plates = platesOf(file.elements);
  if (!(art.from[1] > below && below > above && above > turn && turn > top && left >= end(home) + clear
      && Math.max(...rim.map(end)) + shift <= w(row) - kitInset(row, file)
      && plates.length === 2 && plates.every(p => p.plate.box && x(p.plate) >= to[0] + width + clear))) return null;
  const ease = (s: number) => s * s * (3 - 2 * s);
  for (const tag of moved) tag.box![0] += shift * ease(Math.min(1, m.step / first));
  if (m.step < first) return { ...file };
  if (t === null) {
    const settled = settledPicture(m, start.state, file.elements, hud, art, target);
    return settled && same(settled.box, to) ? { ...file, elements: [...file.elements, settled] } : null;
  }
  if (!same(flightArtBox(m, start.state, file.elements, hud, art, target), to)) return null;
  // Rise through this card's own art bay. For the other columns, cross
  // between the rims and the lessons before turning up the left aisle.
  if (m.chosen !== 0 && plates.some(p => foot(p.plate) + clear > above)) return null;
  const across = m.chosen === 0 ? [] : [[edge, above, width, height]];
  const path = [art.from, [edge, below, width, height], ...across, [safe.x, above, width, height],
    [left, turn, width, height], to];
  const lengths = path.slice(1).map((b, i) => Math.hypot(...b.map((v, j) => v - path[i]![j])));
  let distance = ease(t) * lengths.reduce((a, b) => a + b, 0);
  for (const [i, length] of lengths.entries()) {
    if (distance > length) { distance -= length; continue; }
    const box = path[i]!.map((v, j) => v + (path[i + 1]![j] - v) * distance / length);
    const cue: E = { name: art.name + ' in flight', picture: art.picture, fit: 'contain', box };
    if (!inside(rect(cue), safe) || picture(d, file).items.some(v => v.alpha > 0 && v.kind === 'text'
        && v.color.alpha > 0 && meets(v.rect, rect(cue), clear))) return null;
    return { ...file, elements: [...file.elements, cue] };
  }
  return null;
}

// The copy travels up and left. Its top must stay below the lesson until
// its shrinking right edge clears the plate. Keep the straight flight if
// it already does. Otherwise bend the rise through that padded corner:
// leave ** power = rise. Both axes still ease to rest at the same time.
function pastLesson(from: number[], to: number[], plate: E, s: number, rejoin: boolean) {
  const edge = from[0] + from[2], endEdge = to[0] + to[2];
  const left = x(plate) - clear, bottom = foot(plate) + clear;
  if (edge <= left || endEdge >= left || from[1] <= bottom || to[1] >= bottom) return s;
  const leave = (edge - left) / (edge - endEdge);
  const rise = (from[1] - bottom) / (from[1] - to[1]);
  if (leave <= rise) return s;
  const bent = s ** (Math.log(rise) / Math.log(leave));
  if (!rejoin || s <= leave) return bent;
  // Once the right edge clears the plate, spend half the remaining
  // horizontal distance easing back to the ordinary approach. Both
  // rises increase and the straight one leads, so the blend never dips.
  const u = (s - leave) / ((1 - leave) / 2);
  return u >= 1 ? s : bent + (s - bent) * u * u * (3 - 2 * u);
}

// Unlike a vacant slot, an upgrade must already show exactly the owned
// picture at the native inset. Recheck on the bound choice, not just down.
function occupied(file: File, source: File, state: Deal['state'], card: PaidCard) {
  if (!upgrade(state, card)) return;
  const name = 'weapon slot ' + FIRST, native = source.elements.find(e => e.name === name);
  const form = native?.children?.find(e => e.name === name + ' art');
  if (!native?.box || native.pin !== 'top_left' || !form?.box) return;
  const matches = file.elements.filter(e => e.name === name || (e.part === 'slot.hud' && same(e.box, native.box)));
  const host = matches[0];
  if (matches.length !== 1 || !host || !visible(host) || host.part !== 'slot.hud' || host.name !== name
      || host.picture || host.pin !== native.pin || !same(host.box, native.box) || !inside(rect(host), safe)) return;
  const pictures = children(host).filter(e => e.picture), art = pictures[0];
  if (pictures.length !== 1 || !art?.picture || art.name !== form.name || art.fit !== 'contain' || art.pin
      || art.bleed || art.crop || art.well || art.children || !same(art.box, form.box) || itemOf(art.picture) !== card.item
      || !inside(rect(art), { x: 0, y: 0, width: w(host), height: h(host) })) return;
  const inset = [x(host) + x(art), y(host) + y(art), w(art), h(art)];
  return { host, art, inset };
}

function departure(file: File, d: Draw, paid?: Redraw): File {
  const { core, facts, state } = d, m = facts.handMoment, hand = state?.run.overlay, input = d.command();
  if (!state || state !== core.state() || facts !== core.ui() || hand?.kind !== 'hand' || hand.banishAsk !== null
      || hand.handNo !== FIRST || hand.op !== (paid ? FIRST + 1 : FIRST) || state.run.pause || state.run.frozen || state.run.end
      || core.review || core.halted() || core.holding() || core.asking() || core.fixed() || core.banner()
      || core.fading() || core.refused() || core.formRefused() || !core.handSubmittedPair() || facts.controllerLost
      || input.rest || input.mixed || !input.fingerLast || input.lastDevice !== 'pointer' || input.taps.other(NaN)
      || facts.lesson?.device !== 'touch' || facts.handMode !== 'pick' || facts.handDetail || facts.handFocus
      || facts.handOpen != null || m?.name !== 'choice' || m.by !== 'pick' || m.chosen === null || !m.before
      || m.parts.swap !== null || m.step === null || m.steps === null || m.step < 0 || m.step >= m.steps
      || core.screen().id !== HAND_STANDARD.id || core.screen().moment !== HAND_STANDARD.moment) return file;
  const { chosen, before, step } = m, card = before[chosen], flight = flights.get(before);
  const paired = !paid && pairedDeal(core, hand.cards);
  const single = !paid && !paired && card?.kind === 'relic' ? singleRecipeMate(core, hand.cards) : null;
  const slots = choiceSlots(file, !!paid || paired || !!single), { slotLit, flight: t } = m.parts;
  if (!card || slotLit !== core.options().reduceMotion || (slotLit && t !== null)
      || file.elements.some(e => e.name === 'build strip' || / (in flight|slot lit)$/.test(e.name))) return file;
  const target = generatedHudTarget(slots, state, card);
  if (card.kind === 'relic') {
    const name = 'relic slot ' + (state.build.relics.length + FIRST);
    if ((!paid && !paired && !single) || !card.isNew || card.rank !== FIRST || card.held || !card.item
        || state.build.relics.some(s => s.item === card.item) || slots.filter(e => e.name === name).length !== 1
        || !target || !same(target.about, (paid?.source ?? d.room.file).elements.find(e => e.name === name)?.box)) return file;
  }
  if (!target || target.pin !== 'top_left') return file;
  const owned = !card.isNew;
  const first = ticksOf(settingNumber('level_up_choice_fly_from_s'));
  const end = ticksOf(settingNumber('level_up_choice_fly_from_s') + settingNumber('level_up_choice_fly_s'));
  if (owned) {
    const slot = paid && occupied(file, paid.source, state, card);
    if (!slot || !same(slot.host.box, target.about) || !same(slot.inset, target.to) || !Number.isInteger(step)
        || m.steps !== ticksOf(settingNumber('level_up_choice_s'))
        || t !== (slotLit || step < first || step >= end ? null : (step - first) / (end - first))) return file;
  } else if (!same(target.about, target.to) || slots.filter(e => visible(e) && e.part === 'slot.hud'
      && !e.children && !e.picture && same(e.box, target.about) && inside(rect(e), safe)).length !== 1) return file;
  const light = (name: string): E => ({ name: name + ' slot lit', pin: target.pin, box: target.about,
    stroke: styles.focus_ring.gold, stroke_w: gold_w });
  const touch = input.touch, contact = touch && contacts.get(touch);
  const start = flight?.start ?? contact?.down?.weapon;
  // A paid calm light alone has no authority to carry a body. Only the
  // same submitted card press as an animated departure can do that.
  const declined = () => paid?.calm && card.kind === 'weapon' && paid.next.every(c => c.isNew)
    ? { ...file, elements: [...file.elements, light('card ' + card.item)] } : file;
  if (paid?.calm) {
    if (!slotLit || d.field || d.caption || file === paid.source || file.shape !== family
        || file.screen_id !== HAND_STANDARD.id || file.text_scale !== paid.source.text_scale
        || paid.slots !== slotStamp(slots) || before.length !== paid.next.length
        || before.some((c, i) => c !== paid.next[i]) || (!owned && (card.rank !== FIRST
          || (card.kind !== 'relic' && (card.kind !== 'weapon' || state.build.weapons.some(s => s.item === card.item)))))) return file;
  }
  if (!start || start.paid !== paid || start.state !== state || start.hand !== hand || start.layout !== core.layout()
      || start.ride !== facts || start.win !== core.window() || !start.win.touch || d.field || d.caption
      || start.source !== d.room.file || start.turns !== core.turnsLaid() || start.stamp !== weaponStamp(core)
      || start.source !== loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, paid?.tablet ? handRoomPct() : 125)
      || file === start.source || file.shape !== family || file.text_scale !== start.source.text_scale
      || file.screen_id !== HAND_STANDARD.id || start.cards.length !== before.length
      || start.cards.some((c, i) => c !== before[i] || c !== hand.cards[i])) return declined();
  if (flight ? flight.chosen !== chosen || step < flight.last || state.run.gateTick !== flight.gate
      : !touch || !finger(core, input) || contact?.ride !== facts || touch.on?.id !== 'card:' + chosen
        || touch.on.name !== 'card ' + card.item || !touch.on.enabled) return declined();
  const art = start.pictures[chosen];
  if (!art || start.paired !== paired || (single ? start.single !== single || !start.body
      || start.singleSlots !== slotStamp(slots) : start.slots !== slotStamp(slots))) return declined();
  const native = paid?.tablet ? nativeFlight(file, d, start, art, target, first, end) : null;
  if (paid?.tablet && !native) return file;
  if (flight) flight.last = step;
  else flights.set(before, { start, chosen, gate: state.run.gateTick, last: step });
  if (native) return native;
  if (!slotLit && t === null) {
    const settled = owned && step >= end
      ? { name: art.name + ' settled', picture: art.picture, fit: 'contain' as const, pin: target.pin, box: target.to }
      : settledPicture(m, state, file.elements, start.source, art, target);
    const posed = choiceBody(file, d, start, target.to);
    return settled ? { ...posed, elements: [...posed.elements, settled] } : posed;
  }
  // fit proves blockRect(layout, safe) equals layout.safe. With the same
  // layout, the top-left slot and unpinned row use identical coordinates.
  const cue: E = slotLit ? light(art.name)
    : { name: art.name + ' in flight', picture: art.picture, fit: 'contain' };
  if (t !== null) {
    if (!(t >= 0 && t < 1)) return file;
    const to = owned ? target.to : flightArtBox(m, state, file.elements, start.source, art, target);
    if (!to) return file;
    const s = t * t * (3 - 2 * t);
    const upper = (paid || paired || single) && start.body ? platesOf(start.body)[0]?.plate : null;
    const rise = upper ? pastLesson(art.from, to, upper, s, !!single) : s;
    cue.box = art.from.map((a, i) => a + (to[i] - a) * (i === 1 ? rise : s));
  }
  const posed = slotLit && !paid?.calm && !paired ? file : choiceBody(file, d, start, target.to);
  return { ...posed, elements: [...posed.elements, cue] };
}

// These are provenance records for actual pictures, not a cache of pages
// to compose from, nor guesses based on matching text or matching targets.
type Touch = NonNullable<Input['touch']>;
type Landing = { deal?: Deal; weapon?: WeaponRest; page: Composed; core: Core; targets: string; valid(): boolean; continuous(): boolean;
  origin?: { layout: ReturnType<Core['layout']>; source: File } };
const landings = new WeakMap<HandFrame, Landing>();
const refreshes = new WeakMap<HandFrame, Landing>();
// begin() replaces the UI even on a same-seed restart. A rebind within
// that ride must still answer to its own most recent displayed hand.
type Ride = Draw['facts'];
const latest = new WeakMap<Ride, HandFrame>();
const sealedPages = new WeakSet<Composed>();
const contacts = new WeakMap<Touch, { core: Core; ride: Ride | null; down: Landing | null; reroll?: Deal; stamp: string }>();
const geometry = (page: Composed) => JSON.stringify(page.controls.map(c => [
  c.id, c.name, c.enabled, c.unseen, c.hit, c.drawn, c.over.map(i => i.rect),
]));
function under(page: Composed, point: { x: number; y: number }) {
  const found = page.controls.filter(({ hit, unseen }) => !unseen && point.x >= hit.x && point.x < hit.x + hit.width
    && point.y >= hit.y && point.y < hit.y + hit.height);
  return found.length === 1 ? found[0] : null;
}

export const traceryTouch: typeof terraceTouch = (core, e, page, frame, point) => {
  if (e.pointerType !== 'touch' || !e.isPrimary || !core.window().touch) return null;
  let down: Landing | null = null;
  const touch: Touch = { pointer: e.pointerId, on: null, targets: null };
  const state = core.state();
  const ride = state && state.run.end === null ? core.ui() : null;
  if (state?.run.overlay?.kind === 'hand') {
    if (!ride || !page || !frame || latest.get(ride) !== frame) return null;
    down = landings.get(frame) ?? null;
    if (!down || down.core !== core || down.page !== page || !down.valid() || core.ui().handDetail) return null;
    const t = under(page, point);
    if (!t || !t.enabled) return null;
    touch.on = { id: t.id, name: t.name, enabled: t.enabled };
    touch.targets = down.targets;
  }
  contacts.set(touch, { core, ride, down, stamp: JSON.stringify(touch) });
  return touch;
};

function finger(core: Core, c: Input) {
  const touch = c.touch;
  if (!touch || core.state()?.run.overlay?.kind !== 'hand') return false;
  const proof = contacts.get(touch);
  if (proof?.core !== core || proof.stamp !== JSON.stringify(touch)) return false;
  // A Ride press can precede the simulation. Bind it once on reaching
  // the hand, even when mixed input prevents the fit.
  const ride = core.ui();
  proof.ride ??= ride;
  if (proof.ride !== ride || c.mixed || !c.fingerLast || c.lastDevice !== 'pointer' || c.taps.other(touch.pointer)) return false;
  return c.rest ? !!proof.down && proof.down.continuous() && c.rest.pointer === touch.pointer
    && touch.on?.id === c.rest.id && touch.on.enabled === c.rest.enabled : !c.taps.waits(touch.pointer);
}
function continuity(d: Draw, input: Input) {
  const { core, page, frame, facts } = d;
  if (!finger(core, input)) return false;
  const demand = facts.handDetail;
  // The last page of the entrance is not a landing. An input witnessed
  // outside the hand may start this first rest, never acquire a held read.
  const older = frame && (landings.get(frame) ?? refreshes.get(frame));
  if (older) {
    if (older.core !== core || page !== older.page || !older.continuous()) return false;
    if (frame && landings.has(frame) && latest.get(facts) !== frame) return false;
  } else {
    if (page && sealedPages.has(page)) return false;
    if (!input.rest && !demand && input.touch?.on === null && !latest.has(facts)) return true;
    if (page && page.controls.some(c => c.id.startsWith('card:'))) return false;
  }
  if (!input.rest) return !demand;
  if (!older || !page || !input.touch?.on || input.touch.targets !== older.targets) return false;
  const { on, pointer } = input.touch;
  if (demand && ('card' in demand ? on.id !== 'card:' + demand.card : on.name !== demand.tool)) return false;
  const tap = input.taps.waiting(pointer);
  return !tap || (tap.id === on.id && tap.screen === HAND_STANDARD.id + '/' + HAND_STANDARD.moment
    && under(page, tap)?.id === on.id);
}

function picture(d: Draw, f: File) {
  return compose(f, d.core.layout(), {
    overScene: true, nameOf, words, scroll: {}, shut: d.core.shut, deviceScale: d.core.window().deviceScale,
    cut: id => !!COMMITTED.parts[id], iconWidth: (id, height) => iconWidth(COMMITTED, id, height),
    well: (id, r) => wellOf(COMMITTED, id, r),
  });
}
function clearTargets(d: Draw, f: File, p: Composed, spent = false) {
  const lay = d.core.layout(), k = lay.pxPerUnit;
  const pair = platesOf(f.elements).map(v => blockRect(lay, rect(v.plate)));
  const controls = p.controls.filter(c => c.id.startsWith('card:') || c.id.startsWith('run.card.tool_'));
  return controls.length === handCards(f.elements).length + inputs.tools.order.length &&
    controls.every((c, i) => c.enabled === !(spent && c.id === 'run.card.tool_reroll')
      && !c.unseen && c.hit.width >= floors.finger_pt * k && c.hit.height >= floors.finger_pt * k
      && [c.hit, c.drawn, ...c.over.map(item => item.rect)].every(a => inside(a, lay.safe)
        && !pair.some(b => meets(a, b, space * k)))
      && !controls.slice(i + 1).some(t => meets(c.hit, t.hit, space * k)));
}
function pairShown(f: File, page: Composed, d: Draw) {
  return platesOf(f.elements).every(({ lines }) => lines.every(line => {
    const ranges = page.depths?.filter(v => v.name === line.depth);
    if (!line.depth || ranges?.length !== 1) return false;
    const { from, to } = ranges[0]!;
    const text = page.items.slice(from, to).filter(v => v.kind === 'text'), i = text[0];
    return text.length === 1 && i?.kind === 'text' && i.sizePx > 0 && i.alpha * i.color.alpha > 0
      && Number.isFinite(i.sizePx * i.alpha * i.color.alpha) && plain(i.text) === plain(saidBy(line))
      && inside(i.rect, d.core.layout().safe) && (!i.clip || inside(i.rect, i.clip))
      && !page.items.slice(to).some(item => item.alpha > 0 && meets(item.rect, i.rect));
  }));
}

// Remember only the outgoing faces from a real submitted deal. The live
// state already holds the replacement at the first frame of its swap.
function deal(laid: File, d: Draw, submittedFit = false) {
  const { state, core, facts } = d, hand = state?.run.overlay;
  const tablet = nativeGeometry(d);
  const trio = tablet && submittedFit && !core.options().reduceMotion;
  if (!state || hand?.kind !== 'hand' || hand.op !== FIRST || state.charges.reroll !== 1
      || !core.handSubmittedPair() || facts.handDetail || d.command().rest || d.caption || state.build.banished.length
      || (tablet ? !d.field || (!trio && !partners(core, hand.cards)) : core.store.textSizePct() !== 125 || d.field)) return;
  return { state, hand, cards: hand.cards.slice(), rows: structuredClone(handCards(laid.elements)),
    tablet, trio,
    calm: core.options().reduceMotion, slots: slotStamp(choiceSlots(laid, true)),
    layout: core.layout(), win: core.window(), source: d.room.file, turns: core.turnsLaid() };
}
type Deal = NonNullable<ReturnType<typeof deal>> & { native?: E[] };
type PaidCard = Deal['cards'][number];
// The submitted Tracery deal stacks its two plates. The replacement
// has taller stock faces: use Cove's side-by-side placement for the
// locked frames. Aisle must independently produce this exact pair again
// at rest before any paid press or detail can inherit the gear.
function replacementPair() {
  const teacher = loadedLayout(screens[0], HAND_MOMENTS.first, family, handRoomPct());
  if (!teacher) return;
  const pair = platesOf(structuredClone(teacher.elements));
  const first = pair[0]?.plate, tools = pair[1]?.plate;
  if (!first?.box || !tools?.box || !same(pair.flatMap(p => p.lines.map(l => l.text_key)), [FIRST_CARD, CARD_TOOLS])) return;
  const gap = rules.shapes.ipad.gap_min;
  first.box[0] = middle - (w(first) + gap + w(tools)) / 2;
  tools.box[0] = end(first) + gap;
  tools.box[1] = y(first);
  return [first, tools];
}
function upgrade(state: Deal['state'], card: PaidCard) {
  const held = state.build.weapons;
  return !card.isNew && card.kind === 'weapon' && !!card.item && !card.held && held.length === FIRST
    && held[0]?.item === card.item && held[0].rank === FIRST && card.rank === FIRST + 1;
}
function replacement(state: Deal['state'], cards: PaidCard[], core: Core, native = false) {
  if (cards.some(c => c.held || !c.item || c.item === state.meta.start.loan)) return false;
  if (cards.every(c => c.isNew)) return !native || (cards.length === 3 && state.build.weapons.length === FIRST
    && !state.build.relics.length && new Set(cards.map(c => c.item)).size === cards.length
    && cards.every(c => c.kind === 'weapon' && c.rank === FIRST && c.item !== state.build.weapons[0]?.item));
  const [left, middle, right] = cards;
  return core.window().deviceScale === 1 && core.layout().family === family && core.layout().scale === 1
    && cards.length === 3 && !!left && !!middle && !!right && left.isNew && left.kind === 'weapon' && left.rank === FIRST
    && upgrade(state, middle) && left.item !== middle.item && right.isNew && right.kind === 'relic'
    && right.rank === FIRST && !state.build.relics.length
    && cards.every(c => partnerItems(c.kind, c.item).length === 1);
}

// An Aisle deal may not fit Tracery. Keep its actual submitted outgoing
// rows for the swap only. Never turn that hand into a Tracery landing.
export function rerollDown(d: Draw, laid: File, page: Composed, touch: Touch, point: { x: number; y: number }) {
  const { core, facts, state } = d, hit = under(page, point), hand = state?.run.overlay;
  if (!state || hand?.kind !== 'hand' || hand.handNo !== FIRST || hand.inputFrom > state.run.gateTick
      || state !== core.state() || facts !== core.ui() || facts.handMoment?.name !== 'rest'
      || !idle(d.command()) || !hit?.enabled || hit.id !== 'run.card.tool_reroll' || touch.on?.id !== hit.id
      || !pairShown(laid, page, d) || !same(page, picture(d, laid))) return;
  const start = deal(laid, d);
  if (!start) return;
  const native = structuredClone(platesOf(laid.elements).map(p => p.plate));
  if (native.length !== 2 || !start.cards.some(c => partnerItems(c.kind, c.item).length === 2)) return;
  for (const { lines } of platesOf(native)) for (const line of lines) delete line.depth;
  contacts.set(touch, { core, ride: facts, down: null, reroll: { ...start, native }, stamp: JSON.stringify(touch) });
  return true;
}
type Redraw = Deal & { next: Deal['cards']; identities: Deal['cards']; guard: number; stamp: string; resumed?: true };
const redraws = new WeakMap<Ride, Redraw>();

// Op two alone also admits a refill. Require the actual paid swap's
// replacement array, on the same ride, with its spent state still intact.
function sameRedraw(d: Draw, paid: Redraw, aisle?: File) {
  const { state, core, facts } = d, h = state?.run.overlay;
  return !!state && h?.kind === 'hand' && paid === redraws.get(facts) && state === paid.state
    && h === paid.hand && h.cards === paid.next && h.op === FIRST + 1 && h.handNo === FIRST
    && !state.build.banished.length && !state.charges.reroll && !state.xp.handQueue.length
    && replacement(state, h.cards, core, !!paid.native)
    && state.run.gateTick >= h.inputFrom
    && (paid.tablet ? (aisle ? nativeGeometry(d) : nativeTablet(d)) : core.store.textSizePct() === 125)
    && paid.calm === core.options().reduceMotion
    && paid.win === core.window() && paid.layout === core.layout() && paid.source === d.room.file
    && paid.turns === core.turnsLaid() && paid.stamp === weaponStamp(core);
}

// Terrace alone knows whether this particular protected rest reached
// the surface. It calls this on a new down, never on a passive rebind.
export function paidCardDown(d: Draw, laid: File, page: Composed, touch: Touch, point: { x: number; y: number },
    continuous: () => boolean) {
  const { core, facts } = d, paid = redraws.get(facts), hit = under(page, point);
  if (!paid || !sameRedraw(d, paid) || !idle(d.command()) || facts !== core.ui() || d.state !== core.state()
      || !hit?.enabled || !hit.id.startsWith('card:') || hit.id !== touch.on?.id || hit.name !== touch.on.name
      || !paidPicture(d, laid, page)) return false;
  const weapon = weaponRest(laid, d, page, paid);
  if (!weapon?.body || !weapon.pictures.some((p, i) => p && hit.id === 'card:' + i)) return false;
  const down = { core, page, targets: geometry(page), weapon, continuous, valid: continuous };
  contacts.set(touch, { core, ride: facts, down, stamp: JSON.stringify(touch) });
  return true;
}

// Resume renews the input guard, even without a turn. Fit the same paid
// replacement from scratch, never the old page, press or flight. Only a
// visible protected submission can publish this new presentation stamp.
export function resumedPaid(ordinary: File, d: Draw): { file: File; submitted?(): void } | null {
  return resumeFit(ordinary, d, false);
}

// Re-prove the replacement at every locked draw. The caller receives only
// its picture: no rest, down witness or change to the last submitted deal.
export function paidGuard(ordinary: File, d: Draw) {
  return resumeFit(ordinary, d, true)?.file ?? null;
}

function resumeFit(ordinary: File, d: Draw, locked: boolean): { file: File; submitted?(): void } | null {
  const { state, core, facts } = d, h = state?.run.overlay, prior = redraws.get(facts), input = d.command();
  if (!prior || !state || h?.kind !== 'hand' || prior.state !== state || prior.hand !== h || prior.next !== h.cards
      || prior.identities.some((card, i) => card !== h.cards[i]) || prior.source !== d.room.file
      || facts.handDetail || facts.handMoment?.name !== 'rest' || prior.calm !== core.options().reduceMotion
      || locked !== (state.run.gateTick < h.inputFrom)
      || (locked ? input.mixed || input.rest || input.lastDevice !== 'pointer' || !input.fingerLast
        : input.touch || !idle(input))) return null;
  // A rejected tap during the redraw can leave no touch at unlock.
  // Refit that same paid hand, not a contact or an input landing.
  if ((prior.resumed || prior.next.some(c => !c.isNew)) && sameRedraw(d, prior)) {
    const file = paidHand(ordinary, d);
    return file && { file };
  }
  if (h.inputFrom <= prior.guard || prior.stamp !== weaponStamp(core, prior.guard)
      || !same(prior.win, core.window())) return null;
  const last = core.replay()?.inputs.at(-1);
  if (last?.type !== 'resume' || last.tick + ticksAtRate(optionNumber(state, core.data, 'cardInputDelayS'),
    core.data.stepHz) !== h.inputFrom) return null;
  const fresh: Redraw = { ...prior, resumed: true, guard: h.inputFrom, stamp: weaponStamp(core),
    win: core.window(), layout: core.layout(), turns: core.turnsLaid() };
  const file = paidFit(ordinary, d, fresh);
  if (!file || slotStamp(choiceSlots(file, true)) !== prior.slots) return null;
  if (locked) return { file };
  return { file, submitted() {
    if (redraws.get(facts) === prior && fresh.stamp === weaponStamp(core) && core.layout() === fresh.layout
        && core.window() === fresh.win && core.turnsLaid() === fresh.turns) redraws.set(facts, fresh);
  } };
}

export function paidHand(ordinary: File, d: Draw, aisle?: File) {
  return paidFit(ordinary, d, undefined, aisle);
}

function paidFit(ordinary: File, d: Draw, renewal?: Redraw, aisle?: File) {
  const { core, state, facts } = d, m = facts.handMoment, hand = state?.run.overlay;
  // Both modes keep the rows through the redraw and the Aisle rest.
  // A quiet picture does not authorize a landing or a resume.
  const tablet = m?.name === 'swap' || m?.name === 'settle' || aisle ? nativeGeometry(d) : nativeTablet(d);
  if (!state || hand?.kind !== 'hand' || hand.handNo !== FIRST || hand.op !== FIRST + 1
      || state.build.banished.length || state.charges.reroll !== 0 || state.xp.handQueue.length
      || state.xp.handsShown !== hand.handNo || state.xp.level !== hand.level || !core.handSubmittedPair()
      || (!tablet && core.store.textSizePct() !== 125) || d.field || d.caption
      || !m || (m.name !== 'swap' && m.name !== 'settle' && m.name !== 'rest')
      || !replacement(state, hand.cards, core, tablet)) return null;
  const input = d.command();
  if (m.name !== 'rest' && (!idle(input) || facts.handDetail || m.step === null || m.steps === null
      || m.step < 0 || m.step >= m.steps || m.parts.flight !== null || m.parts.slotLit)) return null;
  let paid = renewal ?? redraws.get(facts);
  if (m.name === 'swap') {
    const before = m.before;
    if (!before || m.by !== 'reroll' || m.parts.swap === null || before.length !== hand.cards.length) return null;
    if (!paid) {
      const touch = input.touch, proof = touch && contacts.get(touch), start = proof?.down?.deal ?? proof?.reroll;
      if (!start || (start.native && hand.cards.every(c => c.isNew)) || !touch || proof?.ride !== facts || !finger(core, input)
          || touch.on?.id !== 'run.card.tool_reroll' || !touch.on.enabled) return null;
      paid = { ...start, next: hand.cards, identities: hand.cards.slice(), guard: hand.inputFrom, stamp: weaponStamp(core) };
      if (start.trio) {
        if (!tablet || !hand.cards.every(c => c.isNew)) return null;
        paid.native = replacementPair();
      }
    }
    if (before.some((c, i) => c !== paid!.cards[i])) return null;
  } else if (m.before || m.by || m.parts.swap !== null) return null;
  if (!paid || paid.calm !== core.options().reduceMotion || paid.state !== state || paid.hand !== hand || paid.next !== hand.cards
      || paid.win !== core.window() || paid.layout !== core.layout() || paid.source !== d.room.file
      || paid.turns !== core.turnsLaid() || paid.stamp !== weaponStamp(core)) return null;
  if (tablet !== paid.tablet) return null;
  // At native Text Aisle must prove the rest again: unlike the locked
  // pictures, it owns all live targets and the sheet before we add gear.
  if (tablet && (!paid.native || renewal || (m.name === 'rest' && (!aisle || !sameRedraw(d, paid, aisle))))) return null;
  const fitted = tablet ? nativeRows(ordinary, d, paid.native, aisle) : fit(ordinary, d, false, false, paid);
  if (tablet && fitted && slotStamp(choiceSlots(fitted, true)) !== paid.slots) return null;
  if ((fitted || (paid.calm && hand.cards.every(c => c.isNew))) && m.name === 'swap') redraws.set(facts, paid);
  return fitted;
}

// Aisle still owns this picture and its held sheet. Compare the actual
// composed page after prepareHand has marked the two lesson depths.
export function paidPicture(d: Draw, laid: File, page: Composed) {
  return clearTargets(d, laid, page, true) && pairShown(laid, page, d) && same(page, picture(d, laid));
}

// No activation. The caller keeps its independent original if there is no
// complete fit. A refresh before the kit gate is never proof of a landing.
export function tracery(ordinary: File, draw: Draw, keyOf: (file: File) => string) {
  return plan(ordinary, draw, keyOf, false);
}

// A new window retires contact continuity, not the submitted lesson.
// Only reflow this ride's original deal at idle. Never register the
// resulting frame as an input landing or a pre-kit refresh.
export function reflowPair(ordinary: File, draw: Draw, keyOf: (file: File) => string) {
  const { core, facts, state, room } = draw;
  const previous = latest.get(facts), shown = previous && landings.get(previous);
  if (!state || shown?.core !== core || !shown.origin || shown.origin.source !== room.file
      || shown.origin.layout.pxPerUnit !== core.window().deviceScale
      || shown.origin.layout === core.layout() || state.build.banished.length || state.xp.handQueue.length
      || draw.field || draw.caption || facts.handDetail || facts.handLessonBefore || !core.handSubmittedPair()) return null;
  return plan(ordinary, draw, keyOf, true);
}

function idle(input: Input) {
  return !input.mixed && !input.rest && input.lastDevice === 'pointer' && input.fingerLast && !input.taps.other(Number.NaN);
}

function plan(ordinary: File, draw: Draw, keyOf: (file: File) => string, projecting: boolean) {
  const { core, room, command, state, facts } = draw;
  const input = command(), layout = core.layout();
  const capturedRest = input.rest, capturedTouch = input.touch;
  if (projecting ? !idle(input) : !continuity(draw, input)) return null;
  const selected = fit(ordinary, draw, projecting);
  if (!selected) return null;
  const field = draw.field && core.store.textSizePct() === handRoomPct() ? draw.field(selected, draw, ordinary) : null;
  const rows = projecting && core.store.textSizePct() === handRoomPct();
  const laid = rows ? replaceCovered(selected, draw, [FIRST_CARD, CARD_TOOLS])
    : field ? { ...selected, elements: field.elements } : selected;
  if (rows && laid === selected) return null;
  const source = room.file;
  const key = keyOf(laid);
  const prepare = core.prepareHand(source, laid);
  if (!prepare) return null;
  const expected = picture(draw, laid);
  if (field && !field.accepts(expected)) return null;
  const targets = geometry(expected);
  if (!clearTargets(draw, laid, expected) || !pairShown(laid, expected, draw)
      || (projecting && expected.controls.some(c => !c.unseen && (c.id.startsWith('card:') || c.id.startsWith('run.card.tool_'))
        && Math.min(c.hit.width, c.hit.height) < floors.finger_pt * core.window().deviceScale))
      || (!projecting && draw.page && draw.frame && refreshes.has(draw.frame) && targets !== geometry(draw.page))) return null;
  const stamp = () => JSON.stringify([source, core.layout(), state?.charges, state?.run.overlay, facts.lesson,
    facts.handMode, facts.handFocus, facts.lessonsSeen, core.flashing(), core.view(), core.saveStands()]);
  const first = stamp(), detail = JSON.stringify(facts.handDetail);
  const stable = () => first === stamp() && !core.review && !facts.controllerLost
    && core.ui() === facts && core.state() === state && room.file === source
    && source === loadedLayout(HAND_STANDARD.id, HAND_STANDARD.moment, family, core.store.textSizePct())
    && !core.banner() && !core.asking() && !core.halted() && !core.holding();
  const wanted = JSON.stringify(expected), hosts = JSON.stringify(laid);
  const current = () => {
    const now = command();
    return stable() && detail === JSON.stringify(facts.handDetail) && now.rest === capturedRest
      && now.touch === capturedTouch && (projecting ? idle(now) && core.handSubmittedPair() : finger(core, now));
  };
  let sealed = false;
  return { laid, key, seal(page: Composed): HandFrame | null {
    if (sealed || !current() || wanted !== JSON.stringify(page) || hosts !== JSON.stringify(laid)) return null;
    sealed = true;
    const raw = prepare(page);
    const items = page.items.slice();
    let attempted = false, shown = false;
    const unchanged = () => stable() && hosts === JSON.stringify(laid)
      && wanted === JSON.stringify(page) && items.every((v, i) => page.items[i] === v);
    const intact = () => raw.current(source, page) && unchanged();
    const continuous = () => {
      const now = command();
      // A release can clear rest. A different hold cannot take its place.
      return (!capturedRest || !now.rest || (now.rest === capturedRest
        && now.touch === capturedTouch && now.taps === input.taps))
        && raw.pointer?.(source, page) === true && unchanged();
    };
    const frame: HandFrame = {
      current(file, p) {
        return file === source && p === page && current() && intact() && (!attempted || shown);
      },
      submit(p, surface) {
        const fresh = !attempted;
        const eligible = frame.current(source, p);
        attempted = true;
        let drawn = false, before = false, after = false;
        const visible = () => {
          const ok = eligible && surface.visible() && current() && intact();
          if (drawn) after = ok; else before = ok;
          return ok;
        };
        const render = (requested: Composed) => {
          const result = surface.render(requested);
          drawn = requested === page && result === page;
          return result;
        };
        shown = false;
        if (fresh) raw.submit(p, { render, visible });
        else { visible(); render(p); visible(); }
        shown = before && drawn && after && current() && intact();
        if (shown && !projecting) {
          latest.set(facts, frame);
          landings.set(frame, { core, page, targets, origin: { layout, source }, weapon: weaponRest(laid, draw, page),
            deal: deal(laid, draw, !!field),
            valid: () => shown && intact(),
            continuous: () => shown && continuous() });
        }
      },
    };
    if (projecting) return intact() ? frame : null;
    const previous = latest.get(facts);
    sealedPages.add(page);
    const pending = () => !attempted && previous === latest.get(facts);
    refreshes.set(frame, { core, page, targets, valid: () => pending() && intact(),
      continuous: () => pending() && continuous() });
    return frame;
  } };
}
